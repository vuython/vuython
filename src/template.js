// The template of a Python component, `<script setup lang="py">`'s, read: HTML with
// Jinja's forms in it, `{{ value }}`, `{% for %}`, `{% if %}`, `{# comment #}`,
// and Python in them, a filter a function called, `{{ slugify(title) }}`. A tree of what it says, which a host
// writes in its own template language; nothing here knows the host's.
//
// Each node keeps where it was written, `at`, an offset of the text, and
// what replaces a form keeps its lines, so that an error and a source map name
// the line the author wrote.

// The forms Jinja has that a template here does not, and why.
const REFUSED = {
    set: 'a template sets no name: compute it in the script, with computed()',
    with: 'a template sets no name: compute it in the script, with computed()',
    include: 'a page is composed by components here: import the component in the script',
    extends: 'a page is composed by components here: import the component in the script',
    block: 'a page is composed by components here, and their slots',
    macro: 'a template defines no function: define it in the script',
    call: 'a template defines no function: define it in the script',
    import: 'a template imports nothing: import in the script',
    from: 'a template imports nothing: import in the script',
    filter: 'a filter is a function of Python, called: `{{ slugify(title) }}`',
    autoescape: 'a value is always shown as text, never as HTML'
};

// The end of a Python string starting at `from`, past its closing quote:
// `'…'`, `"…"`, and between triple quotes.
function stringEnd(text, from) {
    const quote = text[from];
    const triple = text.startsWith(quote.repeat(3), from);
    const close = triple ? quote.repeat(3) : quote;

    for (let i = from + close.length; i < text.length; i++) {
        if (text[i] === '\\') i += 1;
        else if (text.startsWith(close, i)) return i + close.length;
        else if (!triple && text[i] === '\n') break;
    }
    return text.length;
}

// Each place of `sign` in Python's text, outside its strings and its
// brackets, from `from` on.
function* topLevel(text, sign, from = 0) {
    let depth = 0;

    for (let i = from; i < text.length; i++) {
        const c = text[i];

        if (c === '"' || c === "'") {
            i = stringEnd(text, i) - 1;
        } else if ('([{'.includes(c)) {
            depth += 1;
        } else if (depth > 0 && ')]}'.includes(c)) {
            depth -= 1;
        } else if (depth === 0 && text.startsWith(sign, i)) {
            yield i;
        }
    }
}

// Each place of the keyword `word`, `in`, in Python's text, as Python reads
// one: a word of its own, whatever spaces or lines are around it, `in\nrows`
// and `in(rows)`, not the `in` of `index`.
const NAME = /\p{ID_Continue}/u;

function* keyword(text, word, from = 0) {
    for (const at of topLevel(text, word, from)) {
        if (!NAME.test(text[at - 1] ?? '') && !NAME.test(text[at + word.length] ?? '')) yield at;
    }
}

// `x`, `i, x`, `(k, v)` or `(a, b), *rest`: a loop's names, as a host
// unpacks an item, each tuple of Python a list, `[[a, b], ...rest]`.
function loopTarget(text) {
    const target = text.trim().replace(/\(/g, '[').replace(/\)/g, ']').replace(/\*\s*/g, '...');

    return [...topLevel(target, ',')].length ? `[${target}]` : target;
}

// What the template says: its text, the values it shows, its loops and its
// conditions. `options.name` is the tool every refusal is said under,
// `options.source` the file, and `options.line` the line of the file the
// template's text starts on. With `options.closing`, the text runs on past
// the template, which ends at the `</template>` that closes the one it starts
// in, `end`, found past the forms, whose Python may hold one: `{{ "</template>" }}`.
export function readTemplate(text, { name = 'template', source = '', line: first = 1, closing = false } = {}) {
    const starts = [0];

    for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);

    const lineOf = (at) => {
        let line = 0;

        while (line + 1 < starts.length && starts[line + 1] <= at) line += 1;
        return line + first;
    };
    const fail = (message, at) => {
        throw new Error(`${name} — ${message} (${source}:${lineOf(at)})`);
    };
    const breaks = (from, to) => '\n'.repeat(text.slice(from, to).split('\n').length - 1);

    // The form opened at `at`, `{{`, `{%` or `{#`, read to its end.
    const form = (at) => {
        const sign = text.slice(at, at + 2);

        if (sign === '{#') {
            const end = text.indexOf('#}', at + 2);

            if (end < 0) fail('a comment `{#` is never closed by `#}`', at);
            return { kind: 'comment', end: end + 2 };
        }

        const close = sign === '{{' ? '}}' : '%}';
        const [end] = topLevel(text, close, at + 2);

        if (end === undefined) fail(`\`${sign}\` is never closed by \`${close}\``, at);

        const code = text.slice(at + 2, end);

        // Jinja's `{%-` and `-%}`, which trim the spaces around a tag: the
        // host lays out the spaces between tags itself.
        if (code.startsWith('-') || code.endsWith('-')) fail(`\`${sign}-\` and \`-${close}\` trim spaces in Jinja; the spaces between tags are laid out here: write \`${sign}\` and \`${close}\``, at);
        return { kind: sign === '{{' ? 'print' : 'tag', code, end: end + 2 };
    };

    const root = { kind: 'root', children: [] };
    const stack = [root];
    const into = () => {
        const top = stack[stack.length - 1];

        return top.kind === 'if' ? top.branches[top.branches.length - 1].children : top.kind === 'for' && top.empty ? top.empty : top.children;
    };
    const attributes = [];
    let buffer = '';
    let bufferAt = 0;
    const flush = (at) => {
        if (buffer) into().push({ kind: 'text', text: buffer, at: bufferAt });
        buffer = '';
        bufferAt = at;
    };

    // A Jinja tag, `{% for x in xs %}`, opening, continuing or closing a block.
    const tag = (code, at, end) => {
        const [, word = '', rest = ''] = code.match(/^\s*(\w*)\s*([\s\S]*?)\s*$/) ?? [];
        const top = stack[stack.length - 1];
        const lines = breaks(at, end);

        if (REFUSED[word]) fail(`{% ${word} %} has no place here: ${REFUSED[word]}`, at);
        if (word === 'for') {
            const [cut] = keyword(rest, 'in');

            if (cut === undefined) fail('a loop is written `{% for name in values %}`', at);
            // Jinja's loop that calls itself on an item's children.
            if (/\srecursive$/.test(rest) && !/\sif\s+recursive$/.test(rest)) fail('{% for … recursive %} has no place here: a tree is a component that renders itself, `<TreeItem>` in TreeItem.vue', at);

            // Jinja's filter of a loop, `{% for x in xs if x.ok %}`: an `if`
            // with no `else` after it, the values that pass it.
            const names = rest.slice(0, cut).trim();
            let iter = rest.slice(cut + 'in'.length);
            const [test] = keyword(iter, 'if');

            if (test !== undefined && ![...keyword(iter, 'else', test)].length) {
                iter = `[(${names}) for ${names} in (${iter.slice(0, test)}) if ${iter.slice(test + 'if'.length)}]`;
            }

            const node = { kind: 'for', target: loopTarget(names), iter, children: [], empty: null, at, lines, bodyAt: end };

            into().push(node);
            stack.push(node);
        } else if (word === 'if') {
            const node = { kind: 'if', branches: [{ test: rest, children: [], at, lines }], at };

            into().push(node);
            stack.push(node);
        } else if (word === 'elif') {
            if (top.kind !== 'if' || top.branches[top.branches.length - 1].test === null) fail('{% elif %} follows an {% if %} or an {% elif %}', at);
            top.branches.push({ test: rest, children: [], at, lines });
        } else if (word === 'else') {
            if (top.kind === 'if' && top.branches[top.branches.length - 1].test !== null) top.branches.push({ test: null, children: [], at, lines });
            else if (top.kind === 'for' && !top.empty) Object.assign(top, { empty: [], emptyLines: lines });
            else fail('{% else %} follows an {% if %}, an {% elif %} or a {% for %}', at);
        } else if (word === 'endfor' || word === 'endif') {
            if (top.kind !== word.slice(3)) fail(`{% ${word} %} closes no {% ${word.slice(3)} %}`, at);
            top.endLines = lines;
            // Jinja's `loop`, beside each item of a loop whose body reads it.
            if (word === 'endfor') top.loop = /\bloop\b/.test(text.slice(top.bodyAt, at));
            stack.pop();
        } else {
            fail(`{% ${word} %} is no tag of a template: {% for %}, {% if %}, {% elif %}, {% else %} and {% raw %} are`, at);
        }
    };

    // The HTML around the forms: in a tag, `<li …>`, a form may only stand in
    // an attribute's value, which it makes a value of its own.
    let i = 0;
    let depth = 1;
    let end = text.length;

    while (i < text.length) {
        if (closing && text.startsWith('</template', i) && /[\s>]/.test(text[i + 10] ?? '') && --depth === 0) {
            end = i;
            break;
        }
        if (text.startsWith('<!--', i)) {
            const end = text.indexOf('-->', i);
            const stop = end < 0 ? text.length : end + 3;

            buffer += text.slice(i, stop);
            i = stop;
        } else if (text[i] === '<' && /[A-Za-z]/.test(text[i + 1] ?? '')) {
            i = startTag(i);
        } else if (/^\{%-?\s*raw\s*-?%\}/.test(text.slice(i, i + 20))) {
            const open = text.indexOf('%}', i) + 2;
            const close = text.slice(open).search(/\{%\s*endraw\s*%\}/);

            if (close < 0) fail('{% raw %} is never closed by {% endraw %}', i);
            flush(i);
            into().push({ kind: 'raw', text: text.slice(open, open + close), at: i });
            i = text.indexOf('%}', open + close) + 2;
            bufferAt = i;
        } else if (text[i] === '{' && '{%#'.includes(text[i + 1] ?? '')) {
            const found = form(i);

            flush(i);
            if (found.kind === 'comment') buffer += breaks(i, found.end);
            else if (found.kind === 'print') into().push({ kind: 'print', code: found.code, at: i });
            else tag(found.code, i, found.end);
            i = found.end;
            bufferAt = buffer ? bufferAt : i;
        } else {
            if (!buffer) bufferAt = i;
            buffer += text[i];
            i += 1;
        }
    }

    // A start tag from `<`, its attributes read one by one: a value with a
    // form in it becomes an attribute node, the rest stays text.
    function startTag(from) {
        let at = from + 1;

        while (at < text.length && /[\w:.-]/.test(text[at])) at += 1;
        if (!buffer) bufferAt = from;

        const element = text.slice(from + 1, at);

        buffer += text.slice(from, at);

        while (at < text.length && text[at] !== '>') {
            if (text.startsWith('{%', at) || text.startsWith('{{', at)) fail('a tag holds no {% %} nor {{ }} between its attributes: give a value, `class="{{ name }}"`', at);

            const named = text.slice(at).match(/^(\s*)([^\s=>/"']+)(\s*=\s*)?/);

            if (!named || !named[2]) {
                buffer += text[at];
                at += 1;
                continue;
            }

            const [whole, space, attribute, equals] = named;
            const quote = equals ? text[at + whole.length] : '';

            attributes.push({ name: attribute, at: at + space.length });
            if (!equals || (quote !== '"' && quote !== "'")) {
                buffer += whole;
                at += whole.length;
                continue;
            }

            // Its closing quote, past the forms in it, whose Python may hold
            // the same quote, `title="{{ "new" }}"`.
            const open = at + whole.length + 1;
            let close = open;

            while (close < text.length && text[close] !== quote) close = text.startsWith('{{', close) ? form(close).end : close + 1;
            if (close >= text.length) fail(`the value of ${attribute} is never closed`, at);

            const value = text.slice(open, close);

            if (!/\{\{|\{%/.test(value)) {
                buffer += text.slice(at, close + 1);
                at = close + 1;
                continue;
            }
            const pieces = [];
            let from = 0;
            // Its text, which holds no tag of Jinja's, outside the forms, whose
            // Python may hold one, `title="{{ '{% x %}' }}"`.
            const said = (piece, at) => {
                if (piece.includes('{%')) fail(`an attribute holds no {% %}: \`${attribute}="{{ 'on' if active else '' }}"\``, open + at + piece.indexOf('{%'));
                pieces.push({ text: piece });
            };

            while (from < value.length) {
                const start = value.indexOf('{{', from);

                if (start < 0) {
                    said(value.slice(from), from);
                    break;
                }
                if (start > from) said(value.slice(from, start), from);

                const found = form(open + start);

                pieces.push({ code: found.code });
                from = found.end - open;
            }
            buffer += space;
            flush(at + space.length);
            into().push({ kind: 'attribute', name: attribute, quote, pieces, at: at + space.length });
            at = close + 1;
            bufferAt = at;
        }
        if (element === 'template' && text[at - 1] !== '/') depth += 1;
        buffer += text.slice(at, at + 1);
        return at + 1;
    }

    if (closing && depth > 0) fail('<template> is never closed', 0);
    flush(end);
    if (stack.length > 1) {
        const open = stack[stack.length - 1];

        fail(`{% ${open.kind} %} is never closed by {% end${open.kind} %}`, open.at);
    }
    return { nodes: root.children, attributes, end };
}
