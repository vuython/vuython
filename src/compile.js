// Build-time half of Vuython: a `.vue` whose `<script setup lang="py">` is
// Python becomes a `.vue` of JavaScript, which @vitejs/plugin-vue compiles as
// it compiles any. The script runs as one Python function per instance,
// `__setup__`, as Vue runs a `<script setup>`; each expression of the template
// is a function of it, which the template calls; Brycomp compiles the module.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parse as parseSfc, babelParse, extractIdentifiers } from 'vue/compiler-sfc';
import { compile as compileCommon, declaredExports, jsImportLine, moduleBinds, templateDots, JS_RESERVED } from 'brycomp';
import { helpers } from 'brylters';
import { readTemplate } from 'jinjascript';

// What a template of Python refuses, said with Vue's way of doing it.
const ADVICE = { set: 'with computed()', with: 'with computed()', recursive: '`<TreeItem>` in TreeItem.vue' };

const HOST = {
    name: 'vuython',
    bridge: 'vuython/bridge',
    // `readAttr` and `writeAttr`, Python's names the template's dots are
    // written as calls of (`templateDots`).
    runtime: { withNamespace: 'withNamespace', pyError: 'pyError', readAttr: '_vy_read_attr', writeAttr: '_vy_write_attr' },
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
// its value and an inline handler writes through `.value`: a call of one of
// these the script imports from `vue`, under its name or another, as Vue
// knows them by their import, and `define_model`, a macro.
const REF_MAKERS = new Set(['ref', 'shallow_ref', 'computed', 'custom_ref', 'to_ref', 'use_template_ref']);

// The helpers the template's functions call, imported once.
const HELPERS = [
    'from _vuython import unref as _vy_unref, text as _vy_text, plain as _vy_plain, truth as _vy_truth, each as _vy_each, given as _vy_given, handle as _vy_handle, lens as _vy_lens, spread as _vy_spread, named as _vy_named, listeners as _vy_listeners, listener as _vy_listener, through as _vy_through',
    'from _vuython import read_attr as _vy_read_attr, write_attr as _vy_write_attr',
    'from vue import _write as _vy_write, _unview as _vy_unview, _loops as _vy_loops'
].join('\n');

// Brylters' filters, `{{ date(day) }}`, each under its name in every module, as
// Svelthon publishes them, but for a name the script binds or imports, which
// wins as a module's own name wins over a builtin.
const FILTERS = Object.keys(helpers);

// Vue's own directives of a template's structure and of how its text is read,
// which a template of Python writes as Jinja does.
const STRUCTURE = { 'v-for': '{% for %}', 'v-if': '{% if %}', 'v-else-if': '{% elif %}', 'v-else': '{% else %}', 'v-pre': '{% raw %}' };

// What Vue does with a prop's type beyond checking it, which only these
// change: a boolean cast from its absence, a function default taken as it is.
const VUE_TYPES = { bool: 'Boolean', str: 'String', callable: 'Function' };

// Vue's options of a model, those of a prop and its own two.
const MODEL_OPTIONS = ['type', 'required', 'default', 'validator', 'get', 'set'];

// Vue's own directives, which the template compiles; any other is the
// script's, or one the app registered.
const OWN_DIRECTIVES = new Set(['on', 'bind', 'model', 'if', 'else-if', 'else', 'show', 'html', 'text', 'for', 'slot', 'memo', 'once', 'pre', 'cloak', 'is']);

const camel = (name) => name.replace(/[_-]([a-z])/g, (_, letter) => letter.toUpperCase());
const exportable = (name) => /^[A-Za-z_$][\w$]*$/.test(name) && !JS_RESERVED.has(name);

// The JavaScript binding of a name of the script's: its own, or, for a word
// JavaScript keeps, `import Panel as default`, `new = ref(None)`, one of
// Vuython's.
const bindingOf = (name, kind) => (JS_RESERVED.has(name) ? `vuython${kind}_${name}` : name);

// Vue's template nodes and props, by number.
const ELEMENT = 1;
const TEXT = 2;
const COMMENT = 3;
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

// Each node of a tree with the names of the setup's its statements may write
// there: those a function, a lambda or a class it defines binds of its own
// left out (`ownNames`), a class's own past it for a function inside it, as
// Python skips a class's scope (`functions`).
function walkWritable(node, names, visit, functions = names) {
    if (Array.isArray(node)) return node.forEach((one) => walkWritable(one, names, visit, functions));
    if (!node || typeof node !== 'object' || !isNode(node)) return;
    visit(node, names);
    if (scoped(node)) {
        const own = ownNames(node);
        const inner = new Set([...(is(node, 'ClassDef') ? names : functions)].filter((one) => !own.has(one)));

        return walkWritable(node.body, inner, visit, is(node, 'ClassDef') ? functions : inner);
    }
    for (const key of Object.keys(node)) if (key !== 'ctx') walkWritable(node[key], names, visit, functions);
}

// Each name an expression or a statement holds, `named` handed it with the
// names a lambda's parameters, a comprehension's targets, and a function or a
// class it defines bind around it, their own: the same name outside them is
// another, `amount + sum(amount for amount in xs)`, `def go(): xs = 2`. A
// function's own read past a class around it, as Python skips a class's
// scope (`functions`, what the nearest function around it shadows).
function visitNames(node, shadowed, named, functions = shadowed) {
    if (Array.isArray(node)) return node.forEach((one) => visitNames(one, shadowed, named, functions));
    if (!node || typeof node !== 'object' || !isNode(node)) return;
    if (is(node, 'Lambda')) {
        const inner = new Set([...functions, ...ownNames(node)]);

        visitNames(definedAround(node), shadowed, named, functions);
        return visitNames(node.body, inner, named, inner);
    }
    if (scoped(node)) {
        visitNames(definedAround(node), shadowed, named, functions);
        if (is(node, 'ClassDef')) return visitNames(node.body, new Set([...shadowed, ...ownNames(node)]), named, functions);

        const inner = new Set([...functions, ...ownNames(node)]);

        return visitNames(node.body, inner, named, inner);
    }
    if (is(node, 'ListComp', 'SetComp', 'DictComp', 'GeneratorExp')) {
        const inner = new Set(functions);

        walk(node.generators.map((one) => one.target), (one) => is(one, 'Name') && inner.add(one.id));
        node.generators.forEach((one, at) => visitNames([at === 0 ? null : one.iter, one.target, one.ifs], inner, named, inner));
        visitNames(node.generators[0].iter, shadowed, named, functions);
        return visitNames([node.elt, node.key, node.value], inner, named, inner);
    }
    if (is(node, 'Name')) return named(node, shadowed);
    for (const key of Object.keys(node)) if (key !== 'ctx') visitNames(node[key], shadowed, named, functions);
}

// A function or a class of the author's, a scope of its own: Vuython's,
// `def _vy_put(_vy_value):` of a `v-model`, writes the setup's names.
const scoped = (node) => is(node, 'FunctionDef', 'AsyncFunctionDef', 'ClassDef') && !node.name.startsWith('_vy_');

// What Python evaluates of a function, a lambda or a class in the scope
// around it, where it is defined, a walrus there that scope's: its
// decorators, its defaults, its annotations, its bases and its keywords.
const definedAround = (node) => {
    const { args } = node;
    const parameters = args ? [...args.posonlyargs, ...args.args, ...args.kwonlyargs, args.vararg, args.kwarg].filter(Boolean) : [];

    return [node.decorator_list, args?.defaults, args?.kw_defaults, node.returns, parameters.map((one) => one.annotation), node.bases, node.keywords];
};

// Each walrus's target of a scope, `(x := 1)`, one in its comprehensions
// too, as Python binds it there; not one a function, a lambda or a class it
// defines holds, but in what the scope evaluates of them (`definedAround`).
function walruses(node, found = []) {
    if (Array.isArray(node)) {
        for (const one of node) walruses(one, found);
        return found;
    }
    if (!node || typeof node !== 'object' || !isNode(node)) return found;
    if (is(node, 'FunctionDef', 'AsyncFunctionDef', 'ClassDef', 'Lambda')) return walruses(definedAround(node), found);
    if (is(node, 'NamedExpr')) found.push(node.target);
    for (const key of Object.keys(node)) if (key !== 'ctx') walruses(node[key], found);
    return found;
}

// The names a function, a lambda or a class binds of its own, as Python's
// scope has them: its parameters and what its statements bind, but those it
// declares nonlocal, which are the scope's around it; and those it declares
// global, which are the module's, or, `globals` false, left out too.
function ownNames(node, globals = true) {
    const declared = { Global: new Set(), Nonlocal: new Set() };
    const parameters = node.args ? [...node.args.posonlyargs, ...node.args.args, ...node.args.kwonlyargs, node.args.vararg, node.args.kwarg].filter(Boolean) : [];
    // A lambda's an expression, which binds a walrus's names.
    const { body } = node;

    const declarations = (one) => {
        if (Array.isArray(one)) return one.forEach(declarations);
        if (!one || typeof one !== 'object' || !isNode(one) || is(one, 'FunctionDef', 'AsyncFunctionDef', 'ClassDef', 'Lambda')) return;
        if (is(one, 'Global', 'Nonlocal')) for (const name of one.names) declared[is(one, 'Global') ? 'Global' : 'Nonlocal'].add(name);
        for (const key of Object.keys(one)) if (key !== 'ctx') declarations(one[key]);
    };

    declarations(body);

    const own = new Set([...parameters.map((one) => one.arg), ...boundNames(body)]);

    for (const name of declared.Global) globals ? own.add(name) : own.delete(name);
    for (const name of declared.Nonlocal) own.delete(name);
    return own;
}

// Each `global` statement of the script, at any depth of its statements, with
// the function or the class that holds it, null at the script's own level,
// and the functions around that one, the nearest last, a class between them
// passed over, as `nonlocal` passes one.
function globalsOf(node, around = [], def = null, found = []) {
    if (Array.isArray(node)) {
        for (const one of node) globalsOf(one, around, def, found);
        return found;
    }
    if (!node || typeof node !== 'object' || !isNode(node)) return found;
    if (is(node, 'FunctionDef', 'AsyncFunctionDef', 'ClassDef')) return globalsOf(node.body, def && !is(def, 'ClassDef') ? [...around, def] : around, node, found);
    if (is(node, 'Global')) found.push({ node, def, around });
    for (const key of Object.keys(node)) if (key !== 'ctx') globalsOf(node[key], around, def, found);
    return found;
}

// The names statements bind, as Python's scope has them: at any depth of
// their `if`, `for`, `while`, `with`, `try` and `match`, and a walrus's in a
// comprehension or in what the scope evaluates of a function, a lambda or a
// class (`definedAround`), but not a function's, a class's or a
// comprehension's own. A target's names only, not the object an attribute or
// an item is set on. Not, `writes` false, what a handler writes in the setup:
// an assignment's, a `for`'s, a `with`'s and a `del`'s.
function boundNames(node, names = new Set(), writes = true) {
    const target = (one) => {
        if (is(one, 'Name')) names.add(one.id);
        else if (is(one, 'Tuple', 'List')) one.elts.forEach(target);
        else if (is(one, 'Starred')) target(one.value);
    };

    if (Array.isArray(node)) {
        for (const one of node) boundNames(one, names, writes);
        return names;
    }
    if (!node || typeof node !== 'object' || !isNode(node)) return names;
    if (is(node, 'FunctionDef', 'AsyncFunctionDef', 'ClassDef', 'Lambda')) {
        if (!is(node, 'Lambda')) names.add(node.name);
        return boundNames(definedAround(node), names, writes);
    }
    if (is(node, 'ListComp', 'SetComp', 'DictComp', 'GeneratorExp')) {
        walruses(node).forEach(target);
        return names;
    }
    if (writes && is(node, 'Assign', 'Delete')) node.targets.forEach(target);
    if (writes && is(node, 'AugAssign', 'AnnAssign', 'For', 'AsyncFor')) target(node.target);
    if (writes && is(node, 'withitem') && node.optional_vars) target(node.optional_vars);
    if (is(node, 'NamedExpr')) target(node.target);
    if (is(node, 'ExceptHandler', 'MatchAs', 'MatchStar') && node.name) names.add(node.name);
    if (is(node, 'MatchMapping') && node.rest) names.add(node.rest);
    if (is(node, 'Import', 'ImportFrom')) for (const one of node.names) if (one.name !== '*') names.add(one.asname ?? one.name.split('.')[0]);
    for (const key of Object.keys(node)) if (key !== 'ctx') boundNames(node[key], names, writes);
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
    const imported = new Set();
    const refs = new Set();
    const templateRefs = new Set();
    // Each maker imported from `vue`, by its name in the script, and the
    // targets of each call of one.
    const makers = new Map();
    const made = [];
    // The `global` statements of the script's functions.
    const globals = [];
    const macros = { models: [] };
    const edits = [];
    const text = (node) => python.slice(begin(node), end(node));

    // The names a macro is handed: a list of strings, or a dict whose keys
    // they are.
    const names = (node) => {
        if (is(node, 'List', 'Tuple')) return node.elts.map((one) => one.value);
        if (is(node, 'Dict')) return node.keys.map((one) => one.value);
        throw new Error(`vuython — a macro is handed a list or a dict of names, not ${text(node)} (${source})`);
    };

    // A prop's declaration, Vue's own spelled in Python: its type, `int` or
    // `(int, float)`, or its options, `{"type": int, "default": 0, "required":
    // True, "validator": positive}`.
    const declared = (name, options) => {
        const { type } = options;

        return {
            name,
            types: !type || text(type) === 'None' ? [] : is(type, 'Tuple', 'List') ? type.elts.map(text) : [text(type)],
            default: options.default ? text(options.default) : null,
            required: options.required ? text(options.required) === 'True' : false,
            validator: options.validator ? text(options.validator) : null,
            read: [options.default, options.validator].filter(Boolean)
        };
    };
    const props = (node) => {
        if (!node) return [];
        if (!is(node, 'Dict')) return names(node).map((name) => declared(name, {}));
        return node.keys.map((key, at) => {
            const value = node.values[at];

            return declared(key.value, is(value, 'Dict') ? Object.fromEntries(value.keys.map((one, i) => [one.value, value.values[i]])) : { type: value });
        });
    };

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
            const kept = node.names.filter((one) => !(dotted(one) && component(dotted(one), one.asname ?? one.name.split('.').pop())));

            for (const one of kept) imported.add(one.asname ?? one.name.split('.')[0]);
            if (is(node, 'ImportFrom') && node.module === 'vue' && !node.level) for (const one of node.names) if (REF_MAKERS.has(one.name)) makers.set(one.asname ?? one.name, one.name);
            if (kept.length) imports.push(kept.length === node.names.length ? python.slice(begin(node), end(node)) : `${is(node, 'Import') ? 'import' : `from ${node.module} import`} ${kept.map((one) => (one.asname ? `${one.name} as ${one.asname}` : one.name)).join(', ')}`);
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

        // `global last_time` in a function or a class of the script, under an
        // `if` or in a method too: the script is one instance's setup, so its
        // names are the setup's, `nonlocal`; a name it imports, which stays
        // the module's, `global` still.
        globalsOf(node, [], null, globals);

        const value = is(node, 'Assign', 'AnnAssign') ? node.value : is(node, 'Expr') ? node.value : null;

        // Vue's macros, which declare the props, the events and the models at
        // compile time, each call made a name the setup is handed, and what a
        // parent reaches, which the setup hands back.
        if (value && is(value, 'Call') && is(value.func, 'Name')) {
            const macro = value.func.id;
            const as = (name) => edits.push({ from: begin(value), to: end(value), text: lined(value, name) });

            if (makers.has(macro) || macro === 'define_model') made.push({ targets, maker: macro });
            if (macro === 'define_props') {
                macros.props = props(value.args[0]);
                as('_vy_props');
            } else if (macro === 'define_emits') {
                macros.emits = value.args[0] ? names(value.args[0]) : [];
                as('_vy_emit');
            } else if (macro === 'define_model') {
                // `define_model("count", default=0)`: Vue's options as keywords,
                // `get=` and `set=` what the model is read and written through.
                const options = Object.fromEntries(value.keywords.map((one) => [one.arg ?? `**${text(one.value)}`, one.value]));
                const model = declared(value.args[0]?.value ?? 'model_value', options);

                for (const key of Object.keys(options)) {
                    if (!MODEL_OPTIONS.includes(key)) throw new Error(`vuython — define_model() takes Vue's options as keywords, ${MODEL_OPTIONS.join(', ')}: not ${key} (${source}:${line + value.lineno - 1})`);
                }

                // `get` and `set` left in the setup, which they may read, as
                // Vue's own compiler leaves them in `useModel`: handed to the
                // model there, the prop's options written None, on their lines.
                const handed = `_vy_models[${macros.models.length}]`;
                const through = value.keywords.filter((one) => one.arg === 'get' || one.arg === 'set');

                for (const one of through) model[one.arg] = true;
                macros.models.push(model);
                if (!through.length) {
                    as(handed);
                } else {
                    const [first] = value.args;
                    const open = python.indexOf('(', end(value.func)) + 1;

                    edits.push({ from: begin(value.func), to: end(value.func), text: '_vy_through' });
                    edits.push(first ? { from: begin(first), to: end(first), text: lined(first, handed) } : { from: open, to: open, text: `${handed}, ` });
                    for (const one of value.keywords) if (!through.includes(one)) edits.push({ from: begin(one.value), to: end(one.value), text: lined(one.value, 'None') });
                }
            } else if (macro === 'define_expose' && is(node, 'Expr') && value.args.length === 1) {
                macros.exposed = true;
                edits.push({ from: begin(value), to: begin(value.args[0]), text: '_vy_exposed = (' });
            }
        }
    }

    for (const { node: one, def, around } of globals) {
        // At the script's own level, where a module's `global` does nothing.
        if (def === null) {
            edits.push({ from: begin(one), to: end(one), text: 'pass' });
            continue;
        }

        const own = one.names.filter((name) => bindings.has(name));
        const module = one.names.filter((name) => !bindings.has(name));

        // `nonlocal` stops at the nearest function that binds the name, where
        // Python's `global` passes over it to the module: refused.
        for (const name of own) {
            const between = around.find((outer) => ownNames(outer, false).has(name));

            if (between) {
                throw new Error(
                    `vuython — \`global ${name}\` in \`${def.name}${is(def, 'ClassDef') ? '' : '()'}\` cannot reach the setup's \`${name}\` past \`${between.name}()\`, which binds a \`${name}\` of its own: ` +
                        `the script is one instance's setup, whose names a function writes by \`nonlocal\`, and \`nonlocal\` stops at the nearest. Rename one of the two (${source}:${line + one.lineno - 1})`
                );
            }
        }

        const said = [own.length ? `nonlocal ${own.join(', ')}` : '', module.length ? `global ${module.join(', ')}` : ''].filter(Boolean).join('; ');

        edits.push({ from: begin(one), to: end(one), text: said });
    }

    // A maker the script binds to something of its own, `def ref(): …`, is no
    // longer Vue's: what it makes is written as a name Vue cannot tell.
    for (const { targets, maker } of made) {
        if (maker !== 'define_model' && bindings.has(maker)) continue;
        for (const target of targets) {
            if (!is(target, 'Name')) continue;
            refs.add(target.id);
            if (makers.get(maker) === 'use_template_ref') templateRefs.add(target.id);
        }
    }

    // A prop's default and its check, and a model's, run before any setup does,
    // where Vue hoists its macros: none reads a name the setup binds, which
    // Vue refuses as well.
    for (const [macro, declarations] of [['define_props', macros.props ?? []], ['define_model', macros.models]]) {
        visitNames(
            declarations.flatMap((one) => one.read),
            new Set(),
            (node, shadowed) => {
                if (shadowed.has(node.id) || !bindings.has(node.id)) return;
                throw new Error(`vuython — ${macro}() runs before the setup does: it reads ${node.id}, which the setup binds; import it from a module instead (${source}:${line + node.lineno - 1})`);
            }
        );
    }

    return { imports, components, body: edited(python, edits), bindings, imported, refs, templateRefs, macros };
}

// A prop's or a model's declaration as Vue takes it: the type Vue acts on, its
// check Python's alone (`skipCheck`, as Vue's own compiler marks a type it
// cannot check, `(int, str)` an int Vue's `String` would refuse), whether it is
// required; its default and its check, Python's, functions of the
// module, `defs`, which Vue calls before any setup runs, the check in a
// development build only; a model's `get` and `set`, those its setup hands
// `model`.
function declarationJs(one, key, defs, model) {
    const parts = [];
    const vueTypes = one.types.map((type) => VUE_TYPES[type]).filter(Boolean);
    const made = `vuythonNamespace._vy_default_${key}`;

    if (vueTypes.length) parts.push(`type: ${vueTypes.length > 1 ? `[${vueTypes.join(', ')}]` : vueTypes[0]}`, 'skipCheck: true');
    if (one.required) parts.push('required: true');
    if (one.default !== null) {
        defs.push(`def _vy_default_${key}():`, '    return (', one.default, '    )');
        parts.push(one.types.length === 1 && one.types[0] === 'callable' ? `default: vuythonPropValue(${made})` : `default: (props) => vuythonPropDefault(${made}, props)`);
    }
    if (one.types.length || one.validator) {
        const classes = one.types.filter((type) => type !== 'callable').map((type) => (type === 'None' ? 'type(None)' : type));
        const tests = [classes.length ? `isinstance(value, (${classes.join(', ')},))` : '', one.types.includes('callable') ? 'callable(value)' : ''].filter(Boolean);

        defs.push(`def _vy_check_${key}(value, props):`, '    value = _vy_unview(value)', `    return (${tests.join(' or ') || 'True'})${one.validator ? ` and _vy_given(1, (${one.validator}), value, props)` : ''}`);
        parts.push(`validator: (value, props) => vuythonPropCheck(vuythonNamespace._vy_check_${key}, value, props)`);
    }
    for (const name of ['get', 'set']) {
        if (one[name]) parts.push(`${name}: (value) => vuythonModelThrough(${model}, '${name}', value)`);
    }
    return `{ ${parts.join(', ')} }`;
}

// Each expression of the template made a function of the setup's: a read of a
// name the script binds made its value, `_vy_unref(count)`, and a write of
// one of its refs made through `.value`; a prop read off the props.
function templateFunctions(template, script, source) {
    const functions = [];
    const edits = [];
    const used = new Set();
    const directives = new Set();
    const constants = [];
    const reads = new Set();
    const props = new Set((script.macros.props ?? []).map((one) => one.name));
    const start = template.loc.start.offset;
    let count = 0;

    const literalOnly = (code, line) => {
        let only = true;

        walk(pythonTree(`(${code})`, source, line).body[0].value, (node) => {
            if (!is(node, 'Constant', 'List', 'Tuple', 'Set', 'Dict', 'UnaryOp', 'USub', 'UAdd')) only = false;
        });
        return only;
    };

    // A function of the expression, with the names the template's own loops
    // and slots give it as parameters, and the text the template calls it by.
    // A `v-model`'s hands back what reads and writes its target, whose
    // `.value` Vue assigns.
    // Each kept with the line of the `.vue` its expression is on, and on one
    // line where its expression is, so that an error names that line.
    const make = ({ kind, code, scope, wrap = '', line }) => {
        const name = `_vy_${kind === 'handler' ? 'h' : kind === 'model' ? 'm' : 'v'}${count++}`;

        // A value of literals alone made once for the module, as Vue hoists
        // a constant expression: `:tags="['a', 'b']"` the same list at each
        // render, which leaves the child as it was.
        if (kind === 'value' && literalOnly(code, line)) {
            constants.push(`${name}_k = (`, code, ')');
            code = `${name}_k`;
        }
        const params = kind === 'handler' ? ['_vy_event', ...scope] : scope;
        const head = `def ${name}(${params.join(', ')}):`;
        // The expression grouped as Python reads it alone: `1, 2` one tuple,
        // not two arguments of the call that wraps it.
        const value = (text) => (wrap ? `${wrap}((${text}))` : `(${text})`);
        const def =
            kind === 'handler'
                ? `${head}\n${indent(handlerBody(code, line))}`
                : kind === 'model'
                  ? `${head}\n${indent(`def _vy_get():\n    return (\n${code}\n    )\ndef _vy_put(_vy_value):\n    ${code.trim()} = _vy_value\nreturn _vy_lens(_vy_get, _vy_put)`)}`
                  : code.includes('\n')
                    ? `${head}\n${indent(`return ${value(`\n${code}\n`)}`)}`
                    : `${head} return ${value(code)}`;

        // The dots the author wrote find a key as well as an attribute, as
        // Svelthon's do, before the setup's own names are written in.
        functions.push({ text: rewritten(templateDots(HOST, def), [...params, '_vy_value'], line), line });
        if (kind === 'model') return `vuython.${name}(${scope.join(', ')}).value`;
        return kind === 'handler' && scope.length ? `($event) => vuython.${name}($event, ${scope.join(', ')})` : kind === 'handler' ? `vuython.${name}` : `vuython.${name}(${scope.join(', ')})`;
    };

    // A handler of a function, a name, an attribute or an item that holds one,
    // `handlers["pick"]`, or a lambda, as Vue tells a member expression or a
    // function from a statement, is the function called with the event, if it
    // takes one; of statements, they run. Vue's `$event` and `$emit` are the
    // handler's event and the component's emit.
    // Statements a `;` puts on one line, `a = 1; b = 2`, each on its own, which
    // the write of a name that may hold a ref makes two of.
    const handlerBody = (code, line) => {
        const text = eventNames(code, source, line);
        const tree = pythonTree(text, source, line).body;
        const { begin, end } = places(text);

        if (tree.length === 1 && is(tree[0], 'Expr') && is(tree[0].value, 'Name', 'Attribute', 'Subscript', 'Lambda')) return `return _vy_handle(${text.trim()}, _vy_event)`;
        return tree.map((one) => text.slice(begin(one), end(one))).join('\n');
    };

    // The names of the expression rewritten, and the writes of the script's
    // names declared nonlocal.
    const rewritten = (def, params, line) => {
        const tree = pythonTree(def, source, line, false);
        const { begin, end } = places(def);
        const own = new Set(params);
        const fixes = [];
        const nonlocal = new Set();

        // What the handler binds of its own, in the whole of it, as a
        // function's scope binds a name once: a walrus's, one in a lambda or
        // a function of its own there aside; an `except`'s, an import's, a
        // `match`'s, a `def`'s and a `class`'s, as JavaScript's `catch` binds
        // its own; not an assignment's, a `for`'s, a `with`'s nor a `del`'s,
        // which write the setup's. A comprehension's targets and a lambda's
        // parameters are their own, the same names outside them the setup's
        // still: `amount + sum(amount for amount in xs)`.
        boundNames(tree.body[0].body, own, false);

        const named = (node, shadowed) => {
            if (own.has(node.id) || shadowed.has(node.id)) return;

            const store = is(node.ctx, 'Store');

            // `del first`: the setup's name unbound, as Python unbinds it.
            if (is(node.ctx, 'Del')) {
                if (script.bindings.has(node.id)) nonlocal.add(node.id);
                return;
            }
            // A name the script imports may hold a ref, as Vue's own
            // template reads an import: read as its value, written through
            // `.value`, as it cannot be bound again.
            if (script.bindings.has(node.id) || script.imported.has(node.id)) {
                if (store && (script.refs.has(node.id) || !script.bindings.has(node.id))) fixes.push({ from: end(node), to: end(node), text: '.value' });
                else if (store) nonlocal.add(node.id);
                else fixes.push({ from: begin(node), to: end(node), text: `_vy_unref(${node.id})` });
                if (!store && script.bindings.has(node.id)) reads.add(node.id);
            } else if (props.has(node.id) && !store) {
                fixes.push({ from: begin(node), to: end(node), text: `_vy_props.${node.id}` });
            }
        };

        visitNames(tree.body[0].body, new Set(), named);

        const text = maybeRefs(edited(def, fixes), nonlocal, line);
        const names = `nonlocal ${[...nonlocal].join(', ')}\n`;

        // Declared where they are written: a `v-model`'s in its `_vy_put`.
        if (!nonlocal.size) return text;
        return text.includes('def _vy_put(') ? text.replace('def _vy_put(_vy_value):\n', `$&        ${names}`) : text.replace(/:\n/, `:\n    ${names}`);
    };

    // A name of the script's that is not known for a ref, which a function of
    // its own may have made one, `doubled = doubled_ref(count)`: written
    // through `.value` when it holds one, as Vue writes a name it cannot tell.
    // One of several targets or of a group, `first, second = second, first`,
    // `a = b = 0`: the value unpacked into names of the handler's own, then
    // each target written so, in its turn, as Python writes them, left to
    // right: `index, rows[index] = 1, "apple"` at the index the first gave.
    // Simple statements on the statement's own line, which a one-line body
    // takes, `if ok: count = 1`, and its line still the error's; a name's
    // annotation left out, as Python never reads a local's.
    const maybeRefs = (def, names, line) => {
        const tree = pythonTree(def, source, line, false);
        const { begin, end } = places(def);
        const fixes = [];
        let made = 0;

        // Of the names of the setup's a statement may write where it stands
        // (`walkWritable`), `visible`.
        const holds = (target, visible) => {
            let found = false;

            walk(target, (one) => (found ||= is(one, 'Name') && is(one.ctx, 'Store') && visible.has(one.id)));
            return found;
        };
        const written = (target, from, visible) => {
            if (is(target, 'Name') && visible.has(target.id)) return [`${target.id} = _vy_write(${target.id}, ${from})`];
            if (!is(target, 'Tuple', 'List') || !holds(target, visible)) return [`${def.slice(begin(target), end(target))} = ${from}`];

            const owns = target.elts.map(() => `_vy_w${made++}`);
            const unpacked = target.elts.map((one, at) => (is(one, 'Starred') ? `*${owns[at]}` : owns[at]));

            return [`[${unpacked.join(', ')}] = ${from}`, ...target.elts.flatMap((one, at) => written(is(one, 'Starred') ? one.value : one, owns[at], visible))];
        };
        // Where the header of a `for` or a `with` ends, the colon after its
        // last node, past the comments between them, `with (first(),  # one:
        // two`, which alone of what may stand there hold one.
        const headerEnd = (node) => (is(node, 'For', 'AsyncFor') ? end(node.iter) : end(node.items.at(-1).optional_vars ?? node.items.at(-1).context_expr));
        const colonAfter = (text, at) => {
            for (let i = at; i < text.length; i++) {
                if (text[i] === ':') return i + 1;
                if (text[i] === '#') i = text.indexOf('\n', i);
                if (i < 0) break;
            }
            return text.length;
        };

        // `with first() as field, capture(field):`, each context in a `with`
        // of its own, as Python defines several, so that each target is
        // written before the next context is made: a body on its lines one
        // level further for each, a string's own lines as they are.
        const several = [];

        walkWritable(tree.body[0].body, names, (node, visible) => {
            if (is(node, 'With', 'AsyncWith') && node.items.slice(0, -1).some((one) => one.optional_vars && holds(one.optional_vars, visible))) several.push(node);
        });
        if (several.length) {
            const [node] = several;
            const [first] = node.body;
            const deeper = 4 * (node.items.length - 1);
            const block = def.slice(colonAfter(def, headerEnd(node)), begin(first)).includes('\n');
            const keyword = is(node, 'AsyncWith') ? 'async with' : 'with';
            const item = (one) => (one.optional_vars ? `${def.slice(begin(one.context_expr), end(one.context_expr))} as ${def.slice(begin(one.optional_vars), end(one.optional_vars))}` : def.slice(begin(one.context_expr), end(one.context_expr)));
            const headers = node.items.map((one, at) => `${at ? ' '.repeat(node.col_offset + 4 * at) : ''}${keyword} ${item(one)}:`);
            const strings = new Set();
            const starts = [0];

            for (let i = 0; i < def.length; i++) if (def[i] === '\n') starts.push(i + 1);
            walk(node, (one) => {
                if (is(one, 'Constant', 'JoinedStr') && one.end_lineno > one.lineno) for (let at = one.lineno + 1; at <= one.end_lineno; at++) strings.add(at);
            });
            fixes.push({ from: begin(node), to: begin(first), text: `${headers.join('\n')}${block ? `\n${' '.repeat(first.col_offset + deeper)}` : ' '}` });
            if (block) for (let at = first.lineno + 1; at <= node.end_lineno; at++) if (!strings.has(at)) fixes.push({ from: starts[at - 1], to: starts[at - 1], text: ' '.repeat(deeper) });
            return maybeRefs(edited(def, fixes), names, line);
        }

        walkWritable(tree.body[0].body, names, (node, visible) => {
            // `for first in rows:`, `with open_it() as first:`: the target a
            // name of the handler's own, written as an assignment writes it
            // as the body starts, on the colon's line for a body on it.
            const bound = (is(node, 'For', 'AsyncFor') ? [node.target] : is(node, 'With', 'AsyncWith') ? node.items.map((one) => one.optional_vars).filter(Boolean) : []).filter((one) => holds(one, visible));

            if (bound.length) {
                const writes = [];

                for (const target of bound) {
                    const named = `_vy_w${made++}`;

                    fixes.push({ from: begin(target), to: end(target), text: named });
                    writes.push(...written(target, named, visible));
                }

                const colon = colonAfter(def, headerEnd(node));
                const [first] = node.body;
                const block = def.slice(colon, begin(first)).includes('\n');

                fixes.push({ from: colon, to: colon, text: block ? `\n${' '.repeat(first.col_offset)}${writes.join('; ')}` : ` ${writes.join('; ')};` });
            }

            const own = `_vy_w${made}`;

            // `count += 1`: Python's own operator on what the name holds.
            if (is(node, 'AugAssign') && is(node.target, 'Name') && visible.has(node.target.id)) {
                made++;
                fixes.push({ from: begin(node), to: end(node), text: [`${own} = _vy_unref(${node.target.id})`, own + def.slice(end(node.target), end(node)), ...written(node.target, own, visible)].join('; ') });
                return;
            }

            const targets = is(node, 'Assign') ? node.targets : is(node, 'AnnAssign') && node.value ? [node.target] : [];

            if (!targets.some((one) => holds(one, visible))) return;
            made++;
            fixes.push({ from: begin(node), to: end(node), text: [`${own} = ${def.slice(begin(node.value), end(node.value))}`, ...targets.flatMap((one) => written(one, own, visible))].join('; ') });
        });
        return edited(def, fixes);
    };

    const visit = (node, scope) => {
        // Python's text as written, `{{ "A &amp; B" }}`, where Vue's parser
        // decodes it as markup.
        if (node.type === INTERPOLATION) {
            const call = make({ kind: 'value', code: node.content.loc.source, scope, wrap: '_vy_text', line: node.loc.start.line });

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

            // The whole of the loop's text written again, its source a call:
            // Vue places the source in the text it decoded, shorter than the
            // one written by each `&amp;`.
            edits.push({ from: loop.exp.loc.start.offset - start, to: loop.exp.loc.end.offset - start, text: loop.exp.content.slice(0, loop.exp.content.lastIndexOf(from.content)) + call });
            inner = [...new Set([...scope, ...[value, key, index].filter(Boolean).flatMap((one) => patternNames(one.content))])];
        }

        for (const prop of node.props) {
            // `ref="p_element"`, the element in the script's ref of that name,
            // which Vue's own `<script setup>` links by its binding, declared
            // in the JavaScript beside it. A ref of `use_template_ref`'s finds
            // its element by its key.
            if (prop.type === ATTRIBUTE && prop.name === 'ref' && prop.value && script.bindings.has(prop.value.content) && !script.templateRefs.has(prop.value.content)) {
                const binding = bindingOf(prop.value.content, 'Ref');

                used.add(prop.value.content);
                if (binding !== prop.value.content) edits.push({ from: prop.value.loc.start.offset - start, to: prop.value.loc.end.offset - start, text: `"${binding}"` });
                continue;
            }
            // `v-focus`, the script's `v_focus`, which Vue's own `<script
            // setup>` finds as `vFocus`.
            if (prop.type === DIRECTIVE && !OWN_DIRECTIVES.has(prop.name)) {
                const name = `v_${prop.name.replace(/-/g, '_')}`;

                if (script.bindings.has(name) || script.imported.has(name)) directives.add(name);
            }
            // `:[attribute]="colors"` on a component, a prop of the name Python
            // evaluates, its value taken as that name says, as a name written
            // out is: the pair `v-bind` of an object of its own.
            if (component && prop.type === DIRECTIVE && prop.name === 'bind' && prop.arg && !prop.arg.isStatic && prop.exp && !prop.modifiers.length) {
                const call = make({ kind: 'value', code: `_vy_named((${prop.arg.content}), (${prop.exp.content}))`, scope: inner, line: prop.exp.loc.start.line });

                edits.push({ from: prop.loc.start.offset - start, to: prop.loc.end.offset - start, text: `v-bind="${call}"` });
                continue;
            }
            // `:[attribute_name]`, `@[event_name]`, `#[slot_name]`: a name of
            // Python's, between brackets that Vue reads with no space in.
            if (prop.type === DIRECTIVE && prop.arg && !prop.arg.isStatic) {
                const call = make({ kind: 'value', code: prop.arg.content, scope: inner, line: prop.arg.loc.start.line });

                edits.push({ from: prop.arg.loc.start.offset - start + 1, to: prop.arg.loc.end.offset - start - 1, text: call.replace(/, /g, ',') });
            }
            // `:label`, Vue's shorthand of `:label="label"`: the name of Python's
            // it stands for, `:data-kind` of `data_kind`, read as that value.
            const short = prop.type === DIRECTIVE && prop.name === 'bind' && prop.arg?.isStatic && !prop.exp;

            if (prop.type !== DIRECTIVE || (!prop.exp && !short) || prop.name === 'for' || prop.name === 'slot') continue;

            const close = prop.loc.end.offset - start;
            const at = short ? { from: close, to: close } : { from: prop.exp.loc.start.offset - start, to: prop.exp.loc.end.offset - start };
            const code = short ? prop.arg.content.replace(/-/g, '_') : prop.exp.content;
            const line = short ? prop.loc.start.line : prop.exp.loc.start.line;

            if (prop.name === 'on' && !prop.arg) {
                // `v-on="listeners"`: a dict of events and their handlers.
                edits.push({ ...at, text: make({ kind: 'value', code, scope: inner, wrap: '_vy_listeners', line }) });
            } else if (prop.name === 'on') {
                edits.push({ ...at, text: make({ kind: 'handler', code, scope: inner, line }) });
            } else if (prop.name === 'model') {
                // `v-model="row"` of a loop's or a slot's own name, which no
                // write reaches, refused as Vue refuses it.
                const [one] = pythonTree(code.trim(), source, line).body;

                if (is(one.value, 'Name') && inner.includes(one.value.id)) {
                    throw new Error(`vuython — v-model cannot be used on {% for %} or v-slot scope variables because they are not writable (${source}:${line})`);
                }
                edits.push({ ...at, text: make({ kind: 'model', code, scope: inner, line }) });
            } else if (prop.name === 'bind') {
                // An element's attribute as the page takes it; a component's
                // prop as Python holds it, the same object, which the child
                // follows; a component's props spread, `v-bind="attrs"`. What
                // Vue reads of a component itself as it reads it of an element:
                // its class, its style, its key and its ref; a listener,
                // `:on-done="choose"`, as one of `v-on`.
                const plain = !component || ['class', 'style', 'key', 'ref'].includes(prop.arg?.content);
                const listening = prop.arg?.isStatic && /^on[^a-z]/.test(prop.arg.content);
                const call = make({ kind: 'value', code, scope: inner, wrap: plain ? '_vy_plain' : !prop.arg ? '_vy_spread' : listening ? '_vy_listener' : '', line });

                edits.push({ ...at, text: short ? `="${call}"` : call });
            } else if (['if', 'else-if', 'show'].includes(prop.name)) {
                edits.push({ ...at, text: make({ kind: 'value', code, scope: inner, wrap: '_vy_truth', line }) });
            } else if (['html', 'text'].includes(prop.name)) {
                edits.push({ ...at, text: make({ kind: 'value', code, scope: inner, wrap: '_vy_text', line }) });
            } else {
                // `v-memo`'s list, a directive's value: Python's, as it is.
                edits.push({ ...at, text: make({ kind: 'value', code, scope: inner, line }) });
            }
        }
        // A name bound again, an inner loop's or a slot's, is one parameter:
        // Vue hands the innermost.
        for (const child of node.children) visit(child, [...new Set([...inner, ...slotNames])]);
    };

    for (const child of template.ast.children) visit(child, []);
    return { text: edited(template.content, edits), functions, used, directives, constants, reads };
}

// The names a slot's parameters or a loop's item bind: `props`, those of `{
// item: { name }, index: at, size = 1 }`, or of `[[i, book], loop]` and
// `[first, ...rest]`, as Vue's compiler finds them.
const patternNames = (text) =>
    babelParse(`(${text}) => {}`)
        .program.body[0].expression.params.flatMap((one) => extractIdentifiers(one))
        .map((one) => one.name);

// Python's text a level further in, the lines a string of its spans after its
// first as written: they are the string's own text.
function indent(text, by = '    ') {
    const inside = new Set();

    try {
        walk(pythonTree(text, '', 1, false).body, (node) => {
            if (is(node, 'Constant', 'JoinedStr', 'TemplateStr') && node.end_lineno > node.lineno) for (let at = node.lineno + 1; at <= node.end_lineno; at++) inside.add(at);
        });
    } catch {
        // No Python on its own: its SyntaxError is said where it is compiled.
    }
    return text
        .split('\n')
        .map((line, at) => (line && !inside.has(at + 1) ? by + line : line))
        .join('\n');
}

// The SFC of JavaScript a Python one becomes, and the Python module of its
// setup; null for a component whose script is not Python.
// Brylters' filters a component's module imports: those whose name its script
// leaves free.
const filterImports = (script) => {
    const free = FILTERS.filter((one) => !script.bindings.has(one) && !script.imported.has(one));

    return free.length ? `from _brylters import ${free.join(', ')}` : '';
};

// A value of Vue's attribute holding Python, between the quotes its text
// leaves free, its `&` written so that Vue's parser, which decodes the value
// as markup, hands the Python back as it was written.
const attribute = (name, code) => {
    const text = code.replace(/&/g, '&amp;');

    return !text.includes('"') ? `${name}="${text}"` : !text.includes("'") ? `${name}='${text}'` : `${name}="${text.replace(/"/g, '&quot;')}"`;
};

// A text of the markup as the page reads it, `&amp;` an `&`: decoded as Vue's
// parser decodes an attribute's value.
const decoded = (text) =>
    text.includes('&') ? parseSfc(`<template><i title="${text.replace(/"/g, '&quot;')}"></i></template>`).descriptor.template.ast.children[0].props[0].value.content : text;

// `{% raw %}`: its markup as written, as Jinja writes it, each element of it
// kept from Vue's compiler with `v-pre`, its directives attributes as they
// are; the `{{` of the text around them shown as text.
const rawMarkup = (text) => {
    const shown = (part) => part.replace(/\{\{/g, "{{ '{{' }}");
    const at = '<template>'.length;
    let out = '';
    let from = 0;

    for (const one of parseSfc(`<template>${text}</template>`).descriptor.template.ast.children) {
        if (one.type !== ELEMENT) continue;

        const start = one.loc.start.offset - at;
        const name = start + 1 + one.tag.length;

        out += `${shown(text.slice(from, start))}${text.slice(start, name)} v-pre${text.slice(name, one.loc.end.offset - at)}`;
        from = one.loc.end.offset - at;
    }
    return out + shown(text.slice(from));
};

// The text of a template made a Python string.
const pyString = (text) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;

// Vue's `$event` and `$emit` in a handler, the handler's event and the
// component's emit where Python reads a name there, the text they are in a
// string: each made a name of the same length to be parsed, then written back.
const EVENT_NAMES = { $event: '_vy_event', $emit: '_vy_emit' };

function eventNames(code, source, line) {
    const found = [...code.matchAll(/\$(?:event|emit)\b/g)];

    if (!found.length) return code;

    const parsed = found.reduce((text, one) => `${text.slice(0, one.index)}_${text.slice(one.index + 1)}`, code);
    const { begin } = places(parsed);
    const names = new Set();

    walk(pythonTree(parsed, source, line), (node) => is(node, 'Name') && names.add(begin(node)));
    return found.reduceRight((text, one) => (names.has(one.index) ? text.slice(0, one.index) + EVENT_NAMES[one[0]] + text.slice(one.index + one[0].length) : text), code);
}

// The key a loop's first element is given, `<li :key="id(x)">`, which Vue
// takes on the `<template>` that loops: read off the element as Vue's parser
// reads it, past the comments before it, its value as the page reads it,
// `:key` alone the name `key`, as Vue's; its lines kept. Past a condition,
// `{% if row.visible %}<Child :key="row.id">`, the key of the sole element
// each of its branches holds, the same in each.
function hoistKey(body) {
    const at = '<template>'.length;
    const significant = (nodes) => nodes.filter((one) => one.type !== COMMENT && !(one.type === TEXT && !one.content.trim()));
    const has = (one, name) => one.props.some((prop) => prop.type === DIRECTIVE && prop.name === name);
    const keysOf = (nodes) => {
        const [first, ...others] = significant(nodes);

        if (first?.type !== ELEMENT) return null;
        if (!(first.tag === 'template' && has(first, 'if'))) {
            const key = first.props.find((one) => one.type === DIRECTIVE && one.name === 'bind' && one.arg?.isStatic && one.arg.content === 'key');

            return key ? [key] : null;
        }

        const branches = [first];

        for (const one of others) {
            if (one.type !== ELEMENT || one.tag !== 'template' || !(has(one, 'else-if') || has(one, 'else'))) break;
            branches.push(one);
        }

        const keys = [];

        for (const branch of branches) {
            const inner = significant(branch.children);
            const found = inner.length === 1 ? keysOf(inner) : null;

            if (!found) return null;
            keys.push(...found);
        }
        return keys.every((one) => (one.exp?.content ?? 'key') === (keys[0].exp?.content ?? 'key')) ? keys : null;
    };
    const keys = keysOf(parseSfc(`<template>${body}</template>`).descriptor.template.ast.children);

    if (!keys) return { key: null, rest: body };

    let rest = body;

    for (const one of [...keys].sort((a, b) => b.loc.start.offset - a.loc.start.offset)) {
        const to = one.loc.end.offset - at;
        let from = one.loc.start.offset - at;

        while (/\s/.test(rest[from - 1])) from -= 1;
        rest = rest.slice(0, from) + '\n'.repeat(rest.slice(from, to).split('\n').length - 1) + rest.slice(to);
    }
    return { key: keys[0].exp?.content ?? 'key', rest };
}

// The lines of a Jinja tag its Vue form leaves out, written in its tag, where
// they show nothing, `<template v-if="…"\n>`, so that what follows keeps its
// line of the `.vue`.
const kept = (lines = '', written = '') => '\n'.repeat(Math.max(0, lines.length - (written.match(/\n/g)?.length ?? 0)));

// What a template of Python says, written in Vue's: a loop and a condition on
// a `<template>` of their own, a value shown in an attribute the attribute's
// value, Python's text of each piece joined, a comment Vue's, which shows
// nothing, on its own lines, the `--` that would end it parted.
const vueSyntax = (nodes) =>
    nodes
        .map((node) => {
            if (node.kind === 'text') return node.text;
            if (node.kind === 'print') return `{{ ${node.code} }}`;
            if (node.kind === 'raw') return rawMarkup(node.text);
            if (node.kind === 'comment') return `<!--${node.text.replaceAll('--', '- -')}-->`;
            if (node.kind === 'attribute') return attribute(`:${node.name}`, node.pieces.map((one) => ('code' in one ? `_vy_text((${one.code}))` : pyString(decoded(one.text)))).join(' + ') || pyString(''));
            if (node.kind === 'for') {
                // Jinja's `{% else %}` of a loop, shown when it walks nothing:
                // the values read once for both and walked once, as Jinja
                // walks them, held by a loop of one turn around them.
                const values = node.empty ? '_vy_values' : node.iter;
                const { key, rest } = hoistKey(vueSyntax(node.children));
                const each = node.loop ? `[${node.target}, loop] in _vy_loops((${values}))` : `${node.target} in ${values}`;
                const held = node.empty ? `<template ${attribute('v-for', `_vy_values in [_vy_each((${node.iter}))]`)}>` : '';
                const opening = `${held}<template ${attribute('v-for', each)}${key === null ? '' : ` ${attribute(':key', key)}`}`;
                const loop = `${opening}${kept(node.lines, opening)}>${rest}</template`;

                if (!node.empty) return `${loop}${kept(node.endLines)}>`;
                return `${loop}><template v-if="not _vy_each(_vy_values)"${kept(node.emptyLines)}>${vueSyntax(node.empty)}</template></template${kept(node.endLines)}>`;
            }
            const last = node.branches.length - 1;

            return node.branches
                .map((branch, n) => {
                    const opening = `<template ${n === 0 ? attribute('v-if', branch.test) : branch.test === null ? 'v-else' : attribute('v-else-if', branch.test)}`;

                    return `${opening}${kept(branch.lines, opening)}>${vueSyntax(branch.children)}</template${n === last ? kept(node.endLines) : ''}>`;
                })
                .join('');
        })
        .join('');

// The SFC of a Python component, its template written as one of Vue's, on the
// same lines, or null for a component whose script is not Python or which has
// no template: the language is said once, on the script, and the template
// follows it. Found here, outside the script, the style and the comments, whose
// text may hold the word, and read to the `</template>` that closes it past
// those of its slots and of its Python (`readTemplate`), before Vue's parser
// reads its Python as JavaScript. `lang` as HTML writes an attribute, spaces
// around its `=` and quotes or none.
function withVueTemplate(text, source) {
    const blocks = [...text.matchAll(/<!--[\s\S]*?-->|<(script|style)\b([^>]*)>[\s\S]*?<\/\1\s*>/g)];

    if (!blocks.some((one) => one[1] === 'script' && /\bsetup\b/.test(one[2]) && /\blang\s*=\s*(["']?)py\1(?![\w-])/.test(one[2]))) return null;

    const outside = (at) => blocks.every((one) => at < one.index || at >= one.index + one[0].length);
    const open = [...text.matchAll(/<template\b[^>]*>/g)].find((one) => outside(one.index));

    if (!open) return null;

    const start = open.index + open[0].length;
    const line = text.slice(0, start).split('\n').length;

    if (/\blang\s*=/.test(open[0])) throw new Error(`vuython — the template of a Python component is Python, as its script says: it takes no lang (${source}:${line})`);

    const { nodes, attributes, end } = readTemplate(text.slice(start), { name: 'vuython', source, line, closing: true, advice: ADVICE });

    for (const one of attributes) {
        if (STRUCTURE[one.name]) throw new Error(`vuython — a template of Python writes ${one.name} as Jinja does, ${STRUCTURE[one.name]} (${source})`);
    }
    return text.slice(0, start) + vueSyntax(nodes) + text.slice(start + end);
}

export function vueOf(text, source) {
    // Its expressions are Python's, which Vue's parser would read as JavaScript.
    // An empty `<script setup lang="py">` kept: its template is Python's still.
    const options = { filename: source, ignoreEmpty: false, templateParseOptions: { prefixIdentifiers: false } };
    const written = withVueTemplate(text, source);
    const { descriptor, errors } = parseSfc(written ?? text, options);

    if (errors.length) throw errors[0];
    if (descriptor.scriptSetup?.lang !== 'py') return null;
    text = written ?? text;

    const setup = descriptor.scriptSetup;

    const script = scriptParts(setup.content, source, setup.loc.start.line);
    const template = descriptor.template ? templateFunctions(descriptor.template, script, source) : { text: '', functions: [], used: new Set(), directives: new Set(), constants: [], reads: new Set() };
    const { macros } = script;
    // What the setup hands back: the template's functions, the refs of its
    // elements, its directives, what a parent reaches.
    const returned = [
        ...template.functions.map((one) => one.text.match(/^def (\w+)/)[1]).map((one) => [one, one]),
        ...[...template.used].map((one) => [one, one]),
        ...[...template.directives].map((one) => [`_vy_d_${one.slice(2)}`, one]),
        ...(macros.exposed ? [['_vy_exposed', '_vy_exposed']] : [])
    ];
    // Python's `filter_key`, Vue's `filterKey`, which `:filter-key` sets.
    const declarations = [];
    const propsJs = macros.props ? `defineProps({ ${macros.props.map((one, n) => `${camel(one.name)}: ${declarationJs(one, n, declarations)}`).join(', ')} })` : '{}';
    const models = macros.models.map((one, n) => `const vuythonModel${n} = defineModel(${JSON.stringify(camel(one.name))}, ${declarationJs(one, `m${n}`, declarations, `vuythonModel${n}`)});`);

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
    const [first, ...rest] = indent(script.body).split('\n');

    put(setup.loc.start.line, `def __setup__(_vy_props, _vy_emit, _vy_models):${first.trim() ? `\n${first}` : ''}`);
    for (const one of rest) put(lines.length + 1, one);
    for (const one of [...template.functions].sort((a, b) => a.line - b.line)) put(Math.max(lines.length + 1, one.line), indent(one.text), one.line);
    // A name of the script's that the template reads, left unset by the script
    // (`absent`, as Svelthon has it): None, which renders empty.
    for (const name of template.reads) put(lines.length + 1, `    try:\n        ${name}\n    except NameError:\n        ${name} = None`, setup.loc.start.line);
    put(
        lines.length + 1,
        [`    return {${returned.map(([key, value]) => `${JSON.stringify(key)}: ${value}`).join(', ')}}`, ...template.constants, ...declarations, ...script.imports, HELPERS, filterImports(script), ''].join('\n'),
        setup.loc.start.line
    );

    const python = lines.join('\n');

    // Named without Vue's reserved `_` and `$`, which its dev mode keeps from
    // the template.
    const js = [
        `import { setupOf as vuythonSetupOf, propDefault as vuythonPropDefault, propValue as vuythonPropValue, propCheck as vuythonPropCheck, modelThrough as vuythonModelThrough } from 'vuython/bridge';`,
        `import { getCurrentInstance } from 'vue';`,
        `import vuythonNamespace from ${JSON.stringify(`virtual:vuython-setup:${source}`)};`,
        ...script.components.map((one) => `import ${bindingOf(one.local, 'Component')} from ${JSON.stringify(one.from)};`),
        // A component the script imports, a name of its Python too, which an
        // expression reads: `:is="Panel"`, `shown = Panel`.
        ...script.components.map((one) => `vuythonNamespace.${one.local} = ${bindingOf(one.local, 'Component')};`),
        `const vuythonProps = ${propsJs};`,
        // The emit of the events it declares, or of its instance, which `$emit`
        // reads in Vue's own template.
        `const vuythonEmit = ${macros.emits ? `defineEmits(${JSON.stringify(macros.emits)})` : 'getCurrentInstance().emit'};`,
        ...models,
        `const vuython = vuythonSetupOf(vuythonNamespace)(vuythonProps, vuythonEmit, [${macros.models.map((_, n) => `vuythonModel${n}`).join(', ')}]);`,
        ...[...template.used].map((one) => `const ${bindingOf(one, 'Ref')} = vuython.${one};`),
        ...[...template.directives].map((one) => `const ${camel(one)} = vuython._vy_d_${one.slice(2)};`),
        ...(macros.exposed ? ['defineExpose(vuython._vy_exposed);'] : [])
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
    const file = source.endsWith('.py');
    const named = file ? source.split('/').pop().replace(/\.py$/, '') : `vuython_setup_${source.replace(/\W/g, '_')}`;
    const compiled = compileCommon(HOST, python, { name: source.replace(/\W/g, '_'), source, named, jsNames: ['js'], resolves, sourceContent });
    const { root, table, module, map, imported, jsImports, jsImported } = compiled;
    // What JavaScript imports of a `.py`, as Reacthon hands it: `__all__` when
    // the module declares it, as a Python caller reads it, the names the module
    // binds otherwise, in a branch of an `if` as much as at its top, each under
    // its Python name, `new` too, which JavaScript exports but binds no
    // variable to; and what its `__js__` imports, as it is. Its `default`, the
    // module itself, which the namespace JavaScript imports holds.
    const declaration = file ? declaredExports(HOST, root._ast, table, source, 0, compiled.src) : null;
    const exported = file ? (declaration === null ? [...moduleBinds(table)] : declaration.names).filter((n) => !n.startsWith('_') && n !== 'default' && !jsImported.includes(n) && n !== '__js__') : [];
    const handedOn = file ? [...new Set(jsImported)].filter((n) => !n.startsWith('_') && exportable(n) && (declaration === null || declaration.names.includes(n))) : [];
    // A `.py`'s body waits for an import, as Svelthon's does (Bryntime's
    // `pythonModule`): `import optional` under an `if` not taken, in a function
    // never called or in a `try` runs it at that statement, its exception
    // raised there. A setup's runs as the module its `.vue` imports is
    // evaluated.
    const tail = [
        ``,
        `import { moduleNamespace as __vuython_namespace, jsCall as __vuython_jsCall, placeLines as __vuython_lines, pythonModule as __vuython_pythonModule } from 'vuython/bridge';`,
        ...jsImports.map((one) => jsImportLine(HOST, one)),
        `let __vuython_ns = __vuython_namespace();`,
        ...(lines ? [`__vuython_lines(__vuython_ns, ${JSON.stringify(lines)});`] : []),
        ...[...new Set(jsImported)].map((n) => `__vuython_ns.${n} = __vuython_jsCall(${n});`),
        `const __vuython_load = __vuython_pythonModule(__vuython_ns, ${JSON.stringify(named)}, (next) => { __vuython_ns = next; }, () => init(__vuython_ns));`,
        ...(file ? [`export default __vuython_load;`, `export const __vuython_module = () => __vuython_ns;`] : [`__vuython_load();`, `export default __vuython_ns;`]),
        ...(handedOn.length ? [`export { ${handedOn.join(', ')} };`] : [])
    ];

    // What JavaScript imports of a `.py`, `waiting` the module above: its body
    // run as this is evaluated, as importing a JavaScript module runs it, and
    // the names it exports.
    const facade = (waiting) =>
        [
            `import __vuython_load, { __vuython_module } from ${JSON.stringify(waiting)};`,
            `import { exported as __vuython_exported } from 'vuython/bridge';`,
            `__vuython_load();`,
            `const __vuython_ns = __vuython_module();`,
            ...exported.map((n) => {
                const binding = bindingOf(n, 'Export');
                const value = `__vuython_exported(__vuython_ns, ${JSON.stringify(n)})`;

                return binding === n ? `export const ${n} = ${value};` : `const ${binding} = ${value};\nexport { ${binding} as ${n} };`;
            }),
            ...(handedOn.length ? [`export { ${handedOn.join(', ')} } from ${JSON.stringify(waiting)};`] : []),
            `export default __vuython_ns;`
        ].join('\n');

    return { code: `${module}\n${tail.join('\n')}`, map, imports: imported, facade };
}
