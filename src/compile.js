// Build-time half of Vuython: a `.vue` whose `<script setup lang="py">` is
// Python becomes a `.vue` of JavaScript, which @vitejs/plugin-vue compiles as
// it compiles any. The script runs as one Python function per instance,
// `__setup__`, as Vue runs a `<script setup>`; each expression of the template
// is a function of it, which the template calls; Brycomp compiles the module.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parse as parseSfc } from 'vue/compiler-sfc';
import { compile as compileCommon, jsImportLine } from 'brycomp';

const HOST = {
    name: 'vuython',
    bridge: 'vuython/bridge',
    runtime: { withNamespace: 'withNamespace', pyError: 'pyError' },
    reserved: { words: [], said: '' },
    instead: {
        json: '`from_json(text)` reads JSON and `to_json(value)` writes it, which `__js__ = {"brylters": ["from_json", "to_json"]}` imports from Brylters',
        random: '`js.Math.random()` draws a number',
        time: '`js.Date.now()` reads the clock'
    },
    pathOption: 'path',
    fast: '$bryntimeFast'
};

// What Vue's own `<script setup>` makes a ref of, which the template reads as
// its value and an inline handler writes through `.value`.
const REF_MAKERS = new Set(['ref', 'shallow_ref', 'computed', 'custom_ref', 'to_ref', 'define_model', 'use_template_ref']);

// Vue's macros, which name the props and the events at compile time.
const MACROS = { define_props: '_vy_props', define_emits: '_vy_emit' };

// The helpers the template's functions call, imported once.
const HELPERS = [
    'from _vuython import unref as _vy_unref, text as _vy_text, plain as _vy_plain, truth as _vy_truth, each as _vy_each, handle as _vy_handle, lens as _vy_lens'
].join('\n');

// Vue's template nodes and props, by number.
const ELEMENT = 1;
const INTERPOLATION = 5;
const ATTRIBUTE = 6;
const DIRECTIVE = 7;
const COMPONENT = 1;
const SLOT = 2;

const $B = () => globalThis.__BRYTHON__;
const is = (node, ...names) => names.some((one) => node instanceof $B().ast[one]);
// Python's tree of a text; what does not parse, a SyntaxError of the `.vue`,
// on the line the text starts on (`line`) and as many below as the error is,
// or on that line alone for a function written around the author's
// expression (`exact` false).
const pythonTree = (text, source, line = 1, exact = true) => {
    try {
        return $B()._PyPegen.run_parser(new ($B().Parser)(text, source, 'file'));
    } catch (error) {
        let message = String(error?.message ?? error);
        let at = line;

        try {
            message = String($B().$getattr(error, 'msg'));
            if (exact) at = line + Number($B().$getattr(error, 'lineno')) - 1;
        } catch {
            // A JavaScript error of the parser's own, its message as it is.
        }
        throw new SyntaxError(`vuython — SyntaxError: ${message} (${source}:${at})`);
    }
};

// The nodes of a Python tree, each once: an object of one of Brython's AST
// classes, which share no base of their own.
let astClasses = null;
const isNode = (value) => (astClasses ??= new Set(Object.values($B().ast))).has(value?.constructor);

function walk(node, visit) {
    if (Array.isArray(node)) return node.forEach((one) => walk(one, visit));
    if (!node || typeof node !== 'object' || !isNode(node)) return;
    visit(node);
    for (const key of Object.keys(node)) if (key !== 'ctx') walk(node[key], visit);
}

// The names statements bind, as Python's scope has them: at any depth of
// their `if`, `for`, `while`, `with`, `try` and `match`, and a walrus's in a
// comprehension, but not a function's, a class's or a comprehension's own.
// A target's names only, not the object an attribute or an item is set on.
function boundNames(node, names = new Set()) {
    const target = (one) => {
        if (is(one, 'Name')) names.add(one.id);
        else if (is(one, 'Tuple', 'List')) one.elts.forEach(target);
        else if (is(one, 'Starred')) target(one.value);
    };

    if (Array.isArray(node)) {
        for (const one of node) boundNames(one, names);
        return names;
    }
    if (!node || typeof node !== 'object' || !isNode(node)) return names;
    if (is(node, 'FunctionDef', 'AsyncFunctionDef', 'ClassDef')) return names.add(node.name);
    if (is(node, 'Lambda')) return names;
    if (is(node, 'ListComp', 'SetComp', 'DictComp', 'GeneratorExp')) {
        walk(node, (one) => is(one, 'NamedExpr') && target(one.target));
        return names;
    }
    if (is(node, 'Assign', 'Delete')) node.targets.forEach(target);
    if (is(node, 'AugAssign', 'AnnAssign', 'For', 'AsyncFor', 'NamedExpr')) target(node.target);
    if (is(node, 'withitem') && node.optional_vars) target(node.optional_vars);
    if (is(node, 'ExceptHandler', 'MatchAs', 'MatchStar') && node.name) names.add(node.name);
    if (is(node, 'MatchMapping') && node.rest) names.add(node.rest);
    if (is(node, 'Import', 'ImportFrom')) for (const one of node.names) if (one.name !== '*') names.add(one.asname ?? one.name.split('.')[0]);
    for (const key of Object.keys(node)) if (key !== 'ctx') boundNames(node[key], names);
    return names;
}

// The offset of each line of a text, so that a node's line and column say
// where it is in characters.
function places(text) {
    const starts = [0];

    for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
    return { begin: (node) => starts[node.lineno - 1] + node.col_offset, end: (node) => starts[node.end_lineno - 1] + node.end_col_offset };
}

// What replaces a node, on as many lines: each line of the script keeps its
// line of the `.vue`, which an error names.
const lined = (node, text) => text + '\n'.repeat(node.end_lineno - node.lineno);

// Edits made at once, from the end, so that each place stays true.
const edited = (text, edits) => [...edits].sort((a, b) => b.from - a.from).reduce((out, { from, to, text: put }) => out.slice(0, from) + put + out.slice(to), text);

// What the script binds, and which of it is a ref; its imports, which stay at
// the module's top; Vue's macros, by what they name.
function scriptParts(python, source, line) {
    const tree = pythonTree(python, source, line);
    const { begin, end } = places(python);
    const imports = [];
    const components = [];
    const bindings = new Set();
    const refs = new Set();
    const macros = {};
    const edits = [];

    // A component the script imports, as Python imports a module: `import
    // TodoItem` of TodoItem.vue beside it, `from parts import Card` of
    // parts/Card.vue. JavaScript's to import, for the template to find.
    const component = (dotted, local) => {
        const file = `${dotted.replace(/\./g, '/')}.vue`;

        if (!existsSync(resolve(dirname(source), file))) return false;
        components.push({ local, from: `./${file}` });
        return true;
    };

    for (const node of tree.body) {
        if (is(node, 'Import', 'ImportFrom')) {
            const dotted = (one) => (is(node, 'Import') ? one.name : node.level ? null : `${node.module}.${one.name}`);
            const names = node.names.filter((one) => !(dotted(one) && component(dotted(one), one.asname ?? one.name.split('.').pop())));

            if (names.length) imports.push(names.length === node.names.length ? python.slice(begin(node), end(node)) : `${is(node, 'Import') ? 'import' : `from ${node.module} import`} ${names.map((one) => (one.asname ? `${one.name} as ${one.asname}` : one.name)).join(', ')}`);
            edits.push({ from: begin(node), to: end(node), text: lined(node, 'pass') });
            continue;
        }
        // `__js__`, the script's imports of JavaScript, the module's too.
        if (is(node, 'Assign') && node.targets.length === 1 && is(node.targets[0], 'Name') && node.targets[0].id === '__js__') {
            imports.push(python.slice(begin(node), end(node)));
            edits.push({ from: begin(node), to: end(node), text: lined(node, 'pass') });
            continue;
        }
        boundNames(node, bindings);

        const targets = is(node, 'Assign') ? node.targets : is(node, 'AugAssign', 'AnnAssign') ? [node.target] : [];

        // `global last_time` in a function of the script: the script is one
        // instance's setup, so its names are the setup's, `nonlocal`.
        if (is(node, 'FunctionDef', 'AsyncFunctionDef')) {
            walk(node.body, (one) => {
                if (is(one, 'Global')) edits.push({ from: begin(one), to: begin(one) + 'global'.length, text: 'nonlocal' });
            });
        }

        const value = is(node, 'Assign', 'AnnAssign') ? node.value : is(node, 'Expr') ? node.value : null;

        if (value && is(value, 'Call') && is(value.func, 'Name')) {
            if (REF_MAKERS.has(value.func.id)) for (const target of targets) if (is(target, 'Name')) refs.add(target.id);
            if (MACROS[value.func.id]) {
                macros[value.func.id] = value.args[0] ? literal(python.slice(begin(value.args[0]), end(value.args[0])), source) : [];
                edits.push({ from: begin(value), to: end(value), text: lined(value, MACROS[value.func.id]) });
            }
        }
    }

    return { imports, components, body: edited(python, edits), bindings, refs, macros };
}

// A macro's argument, the names of the props or events: a list of strings, or
// a dict whose keys they are.
function literal(text, source) {
    const node = pythonTree(text, source).body[0].value;

    if (is(node, 'List', 'Tuple')) return node.elts.map((one) => one.value);
    if (is(node, 'Dict')) return node.keys.map((one) => one.value);
    throw new Error(`vuython — a macro is handed a list or a dict of names, not ${text} (${source})`);
}

// Each expression of the template made a function of the setup's: a read of a
// name the script binds made its value, `_vy_unref(count)`, and a write of
// one of its refs made through `.value`; a prop read off the props.
function templateFunctions(template, script, source) {
    const functions = [];
    const edits = [];
    const used = new Set();
    const props = new Set(script.macros.define_props ?? []);
    const start = template.loc.start.offset;
    let count = 0;

    // A function of the expression, with the names the template's own loops
    // and slots give it as parameters, and the text the template calls it by.
    // A `v-model`'s hands back what reads and writes its target, whose
    // `.value` Vue assigns.
    // Each kept with the line of the `.vue` its expression is on, and on one
    // line where its expression is, so that an error names that line.
    const make = ({ kind, code, scope, wrap = '', line }) => {
        const name = `_vy_${kind === 'handler' ? 'h' : kind === 'model' ? 'm' : 'v'}${count++}`;
        const params = kind === 'handler' ? ['event', ...scope] : scope;
        const head = `def ${name}(${params.join(', ')}):`;
        const def =
            kind === 'handler'
                ? `${head}\n${indent(handlerBody(code))}`
                : kind === 'model'
                  ? `${head}\n${indent(`def _vy_get():\n    return (\n${code}\n    )\ndef _vy_put(_vy_value):\n    ${code.trim()} = _vy_value\nreturn _vy_lens(_vy_get, _vy_put)`)}`
                  : code.includes('\n')
                    ? `${head}\n${indent(`return ${wrap}(\n${code}\n)`)}`
                    : `${head} return ${wrap}(${code})`;

        functions.push({ text: rewritten(def, [...params, '_vy_value']), line });
        if (kind === 'model') return `vuython.${name}(${scope.join(', ')}).value`;
        return kind === 'handler' && scope.length ? `($event) => vuython.${name}($event, ${scope.join(', ')})` : kind === 'handler' ? `vuython.${name}` : `vuython.${name}(${scope.join(', ')})`;
    };

    // A handler of a function, a method's name or a lambda, is the function
    // called with the event, if it takes one; of statements, they run. Vue's
    // `$event` and `$emit` are the handler's event and the component's emit.
    const handlerBody = (code) => {
        const text = code.replace(/\$event\b/g, 'event').replace(/\$emit\b/g, '_vy_emit');
        const tree = pythonTree(text, source).body;

        return tree.length === 1 && is(tree[0], 'Expr') && is(tree[0].value, 'Name', 'Attribute', 'Lambda') ? `return _vy_handle(${text.trim()}, event)` : text.trim();
    };

    // The names of the expression rewritten, and the writes of the script's
    // names declared nonlocal.
    const rewritten = (def, params) => {
        const tree = pythonTree(def, source);
        const { begin, end } = places(def);
        const own = new Set(params);
        const fixes = [];
        const nonlocal = new Set();

        walk(tree.body[0].body, (node) => {
            if (is(node, 'comprehension')) walk(node.target, (one) => is(one, 'Name') && own.add(one.id));
            if (is(node, 'Lambda')) for (const arg of node.args.args) own.add(arg.arg);
            if (is(node, 'NamedExpr')) own.add(node.target.id);
        });
        walk(tree.body[0].body, (node) => {
            if (!is(node, 'Name') || own.has(node.id)) return;

            const store = is(node.ctx, 'Store');

            if (script.bindings.has(node.id)) {
                if (store && script.refs.has(node.id)) fixes.push({ from: end(node), to: end(node), text: '.value' });
                else if (store) nonlocal.add(node.id);
                else fixes.push({ from: begin(node), to: end(node), text: `_vy_unref(${node.id})` });
            } else if (props.has(node.id) && !store) {
                fixes.push({ from: begin(node), to: end(node), text: `_vy_props.${node.id}` });
            }
        });

        const text = edited(def, fixes);

        return nonlocal.size ? text.replace(/:\n/, `:\n    nonlocal ${[...nonlocal].join(', ')}\n`) : text;
    };

    const visit = (node, scope) => {
        if (node.type === INTERPOLATION) {
            const call = make({ kind: 'value', code: node.content.content, scope, wrap: '_vy_text', line: node.loc.start.line });

            edits.push({ from: node.loc.start.offset - start, to: node.loc.end.offset - start, text: `{{ ${call} }}` });
            return;
        }
        if (node.type !== ELEMENT) return;

        // A component's props and a slot's are Python's, as Python holds them.
        const component = node.tagType === COMPONENT || node.tagType === SLOT;
        let inner = scope;
        const loop = node.props.find((one) => one.type === DIRECTIVE && one.name === 'for');
        // `#item="{ item, index }"`, `v-slot="props"`: the parameters of the
        // slot's content, left to Vue, its names the content's.
        const slot = node.props.find((one) => one.type === DIRECTIVE && one.name === 'slot' && one.exp);
        const slotNames = slot ? patternNames(slot.exp.content) : [];

        // The loop's names, the item's and its index's, its element's own:
        // `[kind, label] in TABS`, the item's pair unpacked by Vue.
        if (loop) {
            const { source: from, value, key, index } = loop.forParseResult;
            const call = make({ kind: 'value', code: from.content, scope, wrap: '_vy_each', line: from.loc.start.line });

            edits.push({ from: from.loc.start.offset - start, to: from.loc.end.offset - start, text: call });
            inner = [...new Set([...scope, ...[value, key, index].filter(Boolean).flatMap((one) => patternNames(one.content))])];
        }

        for (const prop of node.props) {
            // `ref="p_element"`, the element in the script's ref of that name,
            // which Vue's own `<script setup>` links by its binding.
            if (prop.type === ATTRIBUTE && prop.name === 'ref' && prop.value && script.bindings.has(prop.value.content)) {
                used.add(prop.value.content);
                edits.push({ from: prop.loc.start.offset - start, to: prop.loc.end.offset - start, text: `:ref="(el) => (vuython.${prop.value.content}.value = el)"` });
                continue;
            }
            if (prop.type !== DIRECTIVE || !prop.exp || prop.name === 'for' || prop.name === 'slot') continue;

            const at = { from: prop.exp.loc.start.offset - start, to: prop.exp.loc.end.offset - start };
            const code = prop.exp.content;
            const line = prop.exp.loc.start.line;

            if (prop.name === 'on') {
                edits.push({ ...at, text: make({ kind: 'handler', code, scope: inner, line }) });
            } else if (prop.name === 'model') {
                edits.push({ ...at, text: make({ kind: 'model', code, scope: inner, line }) });
            } else if (prop.name === 'bind') {
                // An element's attribute as the page takes it; a component's
                // prop as Python holds it, the same object, which the child
                // follows.
                const plain = !component || ['class', 'style'].includes(prop.arg?.content);

                edits.push({ ...at, text: make({ kind: 'value', code, scope: inner, wrap: plain ? '_vy_plain' : '', line }) });
            } else if (['if', 'else-if', 'show'].includes(prop.name)) {
                edits.push({ ...at, text: make({ kind: 'value', code, scope: inner, wrap: '_vy_truth', line }) });
            } else if (['html', 'text'].includes(prop.name)) {
                edits.push({ ...at, text: make({ kind: 'value', code, scope: inner, wrap: '_vy_text', line }) });
            } else {
                throw new Error(`vuython — v-${prop.name} is not written in Python yet (${source})`);
            }
        }
        // A name bound again, an inner loop's or a slot's, is one parameter:
        // Vue hands the innermost.
        for (const child of node.children) visit(child, [...new Set([...inner, ...slotNames])]);
    };

    for (const child of template.ast.children) visit(child, []);
    return { text: edited(template.content, edits), functions, used };
}

// The names a slot's parameters or a loop's item bind: `props`, those of `{
// item, index: at, size = 1 }`, or of `[kind, label]`.
const patternNames = (text) =>
    /^\s*[{[]/.test(text)
        ? text
              .replace(/^\s*[{[]|[}\]]\s*$/g, '')
              .split(',')
              .map((one) => one.split('=')[0].split(':').pop().trim())
              .filter(Boolean)
        : [text.trim()];

const indent = (text, by = '    ') => text.split('\n').map((line) => (line ? by + line : line)).join('\n');

// The SFC of JavaScript a Python one becomes, and the Python module of its
// setup; null for a component whose script is not Python.
export function vueOf(text, source) {
    // Its expressions are Python's, which Vue's parser would read as JavaScript.
    // An empty `<script setup lang="py">` kept: its template is Python's still.
    const { descriptor, errors } = parseSfc(text, { filename: source, ignoreEmpty: false, templateParseOptions: { prefixIdentifiers: false } });

    if (errors.length) throw errors[0];

    const setup = descriptor.scriptSetup;

    if (!setup || !['py', 'python'].includes(setup.lang)) return null;

    const script = scriptParts(setup.content, source, setup.loc.start.line);
    const template = descriptor.template ? templateFunctions(descriptor.template, script, source) : { text: '', functions: [], used: new Set() };
    const names = [...template.functions.map((one) => one.text.match(/^def (\w+)/)[1]), ...template.used];

    // Laid out on the lines of the `.vue`, so that an error, and the source
    // map, name the line the author wrote: `def __setup__` on the line of the
    // `<script>`, each line of the script on its own, each function of the
    // template from its expression's line on where the template follows; the
    // module's imports last, which run before JavaScript calls the setup.
    // And the line of the `.vue` each line stands for, which an error names
    // (`placeLines`): a function of the template pushed further down by the
    // ones before it, its expression's.
    const lines = [];
    const vueLines = [];
    const put = (at, text, line) => {
        while (lines.length < at - 1) {
            lines.push('');
            vueLines.push(lines.length);
        }
        for (const one of text.split('\n')) {
            lines.push(one);
            vueLines.push(line ?? lines.length);
        }
    };
    const [first, ...rest] = script.body.split('\n');

    put(setup.loc.start.line, `def __setup__(_vy_props, _vy_emit):${first.trim() ? `\n${indent(first)}` : ''}`);
    for (const one of rest) put(lines.length + 1, indent(one));
    for (const one of [...template.functions].sort((a, b) => a.line - b.line)) put(Math.max(lines.length + 1, one.line), indent(one.text), one.line);
    put(lines.length + 1, [`    return {${names.map((one) => `${JSON.stringify(one)}: ${one}`).join(', ')}}`, ...script.imports, HELPERS, ''].join('\n'), setup.loc.start.line);

    const python = lines.join('\n');

    const { macros } = script;
    // Named without Vue's reserved `_` and `$`, which its dev mode keeps from
    // the template.
    const js = [
        `import { setupOf as vuythonSetupOf } from 'vuython/bridge';`,
        `import { getCurrentInstance } from 'vue';`,
        `import * as vuythonModule from ${JSON.stringify(`virtual:vuython-setup:${source}`)};`,
        ...script.components.map((one) => `import ${one.local} from ${JSON.stringify(one.from)};`),
        // Python's `filter_key`, Vue's `filterKey`, which `:filter-key` sets.
        `const vuythonProps = ${macros.define_props ? `defineProps(${JSON.stringify(macros.define_props.map((one) => one.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())))})` : '{}'};`,
        // The emit of the events it declares, or of its instance, which `$emit`
        // reads in Vue's own template.
        `const vuythonEmit = ${macros.define_emits ? `defineEmits(${JSON.stringify(macros.define_emits)})` : 'getCurrentInstance().emit'};`,
        `const vuython = vuythonSetupOf(vuythonModule.namespace)(vuythonProps, vuythonEmit);`
    ].join('\n');

    // The script's block replaced by one of JavaScript, the template by its
    // calls; the rest, a style, as it is.
    const open = text.lastIndexOf('<script', setup.loc.start.offset);
    const close = text.indexOf('</script>', setup.loc.end.offset) + '</script>'.length;
    const edits = [{ from: open, to: close, text: `<script setup>\n${js}\n</script>` }];

    if (descriptor.template) edits.push({ from: descriptor.template.loc.start.offset, to: descriptor.template.loc.end.offset, text: template.text });
    return { vue: edited(text, edits), python, lines: vueLines };
}

// A module Brycomp compiles: a `.py`, published under its name, which Python
// imports it by; a component's setup, under a name of its path, which nothing
// imports.
export function pythonModule(python, source, { resolves = null, sourceContent = python, lines = null } = {}) {
    const named = source.endsWith('.py') ? source.split('/').pop().replace(/\.py$/, '') : `vuython_setup_${source.replace(/\W/g, '_')}`;
    const compiled = compileCommon(HOST, python, { name: source.replace(/\W/g, '_'), source, named, jsNames: ['js'], resolves, sourceContent });
    const { module, map, imported, jsImports, jsImported } = compiled;
    const tail = [
        ``,
        `import { moduleNamespace as __vuython_namespace, jsCall as __vuython_jsCall, placeLines as __vuython_lines } from 'vuython/bridge';`,
        ...jsImports.map((one) => jsImportLine(HOST, one)),
        `const __vuython_ns = __vuython_namespace(${JSON.stringify(named)});`,
        ...(lines ? [`__vuython_lines(__vuython_ns, ${JSON.stringify(lines)});`] : []),
        ...[...new Set(jsImported)].map((n) => `__vuython_ns.${n} = __vuython_jsCall(${n});`),
        `init(__vuython_ns);`,
        `export const namespace = __vuython_ns;`
    ];

    return { code: `${module}\n${tail.join('\n')}`, map, imports: imported };
}
