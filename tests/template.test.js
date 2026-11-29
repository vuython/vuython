// What a template of Python refuses, and on which line of the `.vue` it says so.
import { createApp, nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import { vueOf } from '../src/compile.js';
import Reserved from './fixtures/Reserved.vue';
import Retitled from './fixtures/Retitled.vue';
import Shown from './fixtures/Shown.vue';
import Stringed from './fixtures/Stringed.vue';
import Withheld from './fixtures/Withheld.vue';
import Scoped from './fixtures/Scoped.vue';
import Unset from './fixtures/Unset.vue';
import Unlooped from './fixtures/Unlooped.vue';
import Unioned from './fixtures/Unioned.vue';

const component = (template) => `<script setup lang="py">\nxs = [1]\n</script>\n\n<template>\n${template}\n</template>\n`;

describe('a template of Python', () => {
    it.each([
        ['<li v-for="x in xs">{{ x }}</li>', 'writes v-for as Jinja does, {% for %}'],
        ['<p v-if="xs">some</p>', 'writes v-if as Jinja does, {% if %}'],
        ['<p v-pre>{{ xs }}</p>', 'writes v-pre as Jinja does, {% raw %}'],
        ['{% set y = 2 %}', '{% set %} has no place here: a template sets no name: compute it in the script, with computed() (Shelf.vue:6)'],
        ['{% include "row.html" %}', 'a page is composed by components here'],
        ['<li {% if xs %}class="on"{% endif %}>', 'a tag holds no {% %} nor {{ }} between its attributes'],
        ['<p class="{% if xs %}on{% endif %}">', 'an attribute holds no {% %}'],
        ['\n{% for x in xs %}<b>{{ x }}</b>', '{% for %} is never closed by {% endfor %} (Shelf.vue:7)'],
        ['{% endif %}', '{% endif %} closes no {% if %}'],
        ['{% else %}', '{% else %} follows an {% if %}, an {% elif %} or a {% for %}'],
        ['{% while xs %}', '{% while %} is no tag of a template'],
        ['{% for x in xs recursive %}<b>{{ x }}</b>{% endfor %}', '{% for … recursive %} has no place here: a tree is a component that renders itself'],
        ['{%- if xs -%}<p>some</p>{% endif %}', '`{%-` and `-%}` trim spaces in Jinja'],
        ['<p>{{- xs[0] }}</p>', '`{{-` and `-}}` trim spaces in Jinja'],
        ['\n\n<p>{{ xs + }}</p>', /^vuython — SyntaxError: .+ \(Shelf\.vue:8\)$/],
        ['\n<button @click="xs.append(">add</button>', /^vuython — SyntaxError: .+ \(Shelf\.vue:7\)$/],
        ['<input v-model="xs[">', /^vuython — SyntaxError: .+ \(Shelf\.vue:6\)$/],
        ['{% for x in xs %}\n<input v-model="x">{% endfor %}', 'vuython — v-model cannot be used on {% for %} or v-slot scope variables because they are not writable (Shelf.vue:7)']
    ])('refuses %s', (template, message) => {
        expect(() => vueOf(component(template), 'Shelf.vue')).toThrow(message);
    });

    it("writes the setup's name a global declares in a method or in a function under an if, and lets one of the script's own level do nothing, as a module's", () => {
        const shelf =
            '<script setup lang="py">\nlabel = "pear"\nglobal label\n\n\nclass Box:\n    def put(self):\n        global label\n        label = "apple"\n\n\nif label:\n\n    def change():\n        global label\n        label = "plum"\n</script>\n\n<template>\n<p>{{ label }}</p>\n</template>\n';
        const { python } = vueOf(shelf, 'Shelf.vue');

        expect(python.match(/nonlocal label/g)).toHaveLength(2);
        expect(python).not.toContain('global label');
    });

    it("refuses a global that nonlocal cannot write past a function around it binding the name of its own, where Python's reaches the module", () => {
        const shelf = '<script setup lang="py">\nfield = "pear"\n\n\ndef change():\n    field = "local"\n\n    def inner():\n        global field\n        field = "apple"\n\n    inner()\n</script>\n\n<template>\n<p>{{ field }}</p>\n</template>\n';

        expect(() => vueOf(shelf, 'Shelf.vue')).toThrow(/`global field` in `inner\(\)` cannot reach the setup's `field` past `change\(\)`.+\(Shelf\.vue:9\)$/);
        expect(() => vueOf(shelf.replace('    field = "local"\n', '    global field\n'), 'Shelf.vue')).not.toThrow();
    });

    it("refuses a prop's default or check that reads a name of the setup, which runs after it, as Vue does", () => {
        const declaring = (options) => `<script setup lang="py">\ndef guest():\n    return "Guest"\n\n\nprops = define_props({"title": ${options}})\n</script>\n\n<template><p>{{ title }}</p></template>\n`;

        expect(() => vueOf(declaring('{"type": str, "default": guest}'), 'Card.vue')).toThrow(
            'vuython — define_props() runs before the setup does: it reads guest, which the setup binds; import it from a module instead (Card.vue:6)'
        );
        expect(() => vueOf(declaring('{"type": str, "validator": lambda guest: guest != ""}'), 'Card.vue')).not.toThrow();
    });

    it("takes a model's get or set that reads a name of the setup, as Vue keeps them in the setup, and refuses an option of its prop that does, and an option Vue has not", () => {
        const modelled = (options) => `<script setup lang="py">\ndef shout(value):\n    return value.upper()\n\n\nword = define_model("word", ${options})\n</script>\n\n<template><p>{{ word }}</p></template>\n`;

        expect(() => vueOf(modelled('get=shout, set=lambda value: shout(value)'), 'Card.vue')).not.toThrow();
        // On the line of the `.vue` it is written on.
        expect(vueOf(modelled('\n    default="a",\n    get=shout,\n'), 'Card.vue').python.split('\n').findIndex((one) => one.includes('get=shout')) + 1).toBe(8);
        expect(() => vueOf(modelled('default=shout("a"), get=shout'), 'Card.vue')).toThrow(
            'vuython — define_model() runs before the setup does: it reads shout, which the setup binds; import it from a module instead (Card.vue:6)'
        );
        expect(() => vueOf(modelled('defualt=""'), 'Card.vue')).toThrow(
            "vuython — define_model() takes Vue's options as keywords, type, required, default, validator, get, set: not defualt (Card.vue:6)"
        );
        expect(() => vueOf(modelled('**options'), 'Card.vue')).toThrow(/: not \*\*options \(Card\.vue:6\)$/);
    });

    it("says a script's SyntaxError at its line of the .vue", () => {
        expect(() => vueOf('<script setup lang="py">\nxs = [1]\nys = [\n</script>\n\n<template><p>{{ xs }}</p></template>\n', 'Shelf.vue')).toThrow(
            /^vuython — SyntaxError: .+ \(Shelf\.vue:3\)$/
        );
    });

    it.each([
        ['changed', /NotImplementedError: loop\.changed\(\) remembers[^\n]*loop\.previtem/],
        ['depth', /NotImplementedError: loop\.depth counts the levels of a recursive loop/]
    ])("refuses Jinja's loop.%s when the loop reads it", async (asked, message) => {
        const root = document.createElement('div');
        const app = createApp(Unlooped);
        const errors = [];

        app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
        app.mount(root);
        root.querySelector(`button.${asked}`).click();
        await nextTick();
        app.unmount();

        expect(errors.join('\n')).toMatch(message);
    });

    it("takes a name of Python's that JavaScript keeps for itself, a component's or an element's ref", async () => {
        const root = document.createElement('div');
        const app = createApp(Reserved);

        app.mount(root);
        await nextTick();
        expect(root.innerHTML).toBe('<p>closed</p><p>P</p>');
        app.unmount();
    });

    it('shows what each ref a list, a tuple, a dict or a view holds holds, as Vue shows one, in the text of Python, a list that holds itself too', async () => {
        const root = document.createElement('div');
        const app = createApp(Shown);

        app.mount(root);
        await nextTick();
        expect(root.textContent).toBe("['pear', ('fig',)] {'label': 'kiwi', 'rows': ['lime']} {'n': 1} ['plum'] ['date', [...]] [1, [...]]");
        app.unmount();
    });

    it("writes a name a function declares global as the module's, an import, or as the setup's, a name it binds", async () => {
        const root = document.createElement('div');
        const app = createApp(Retitled);

        app.mount(root);
        await nextTick();
        root.querySelector('button').click();
        await nextTick();
        expect(root.querySelector('p').textContent).toBe('apple:1:1');
        app.unmount();
    });

    it.each([
        ['open', 'apple:apple:1:'],
        ['twice', 'apple:apple:1:apple;'],
        ['unwound', 'apple:apple:0:'],
        ['block', 'apple:apple:1:apple;block'],
        ['commented', 'apple:apple:1:apple;'],
        ['looped', 'apple:apple:1:']
    ])("writes a name of the setup's a handler's with binds through the ref it holds, as an assignment writes it, before the next context is made (%s)", async (button, shown) => {
        const root = document.createElement('div');
        const app = createApp(Withheld);

        app.mount(root);
        await nextTick();
        root.querySelector(`button.${button}`).click();
        await nextTick();
        expect(root.querySelector('p').textContent).toBe(shown);
        app.unmount();
    });

    it("keeps a string's own lines as written, in the script and in a handler, where the setup lays the code out further in", async () => {
        const root = document.createElement('div');
        const app = createApp(Stringed);

        app.mount(root);
        await nextTick();
        root.querySelector('button').click();
        await nextTick();
        expect(root.querySelector('p').textContent).toBe("'a\\nb' 'c\\na\\nb' 'd\\ne'");
        app.unmount();
    });

    it.each([
        ['own', 'pear:0:'],
        ['declared', 'apple:1:'],
        ['lambda', 'pear:0:5'],
        ['defaulted', 'pear:0:apple']
    ])("writes a name of the setup's in a function a handler defines only where Python's scope makes it the setup's, its own bound there, a walrus's in a lambda or a default too (%s)", async (button, shown) => {
        const root = document.createElement('div');
        const app = createApp(Scoped);

        app.mount(root);
        await nextTick();
        root.querySelector(`button.${button}`).click();
        await nextTick();
        expect(root.querySelector('p').textContent).toBe(shown);
        app.unmount();
    });

    it("binds the name an except gives in the handler, the whole of it, as Python binds one in a function, the setup's left as it is", async () => {
        const root = document.createElement('div');
        const app = createApp(Scoped);

        app.mount(root);
        await nextTick();
        root.querySelector('button.excepted').click();
        await nextTick();
        expect(root.querySelector('p').textContent).toBe('pear:0:inside');
        app.unmount();
    });

    it("writes a name of the setup's in a method under nonlocal, its class's own left as it is, as Python skips a class's scope", () => {
        const { python } = vueOf(component('<button @click="class Box:\n    xs = 1\n\n    def put(self):\n        nonlocal xs\n        xs = 2">x</button>'), 'Shelf.vue');

        expect(python).toMatch(/\n +xs = 1\n/);
        expect(python).toMatch(/nonlocal xs\n +(_vy_w\d+) = 2; xs = _vy_write\(xs, \1\)/);
    });

    it("makes each context of an async with an async with of its own, as of a with, so that each target is written before the next context is made", () => {
        const { python } = vueOf(component('<button @click="async def go():\n    nonlocal xs\n    async with a() as xs, b(xs):\n        pass">x</button>'), 'Shelf.vue');

        expect(python).toMatch(/async with a\(\) as (_vy_w\d+):\n +xs = _vy_write\(xs, \1\)\n +async with b\(/);
    });

    it("unbinds a name of the setup's a handler deletes, as Python does", () => {
        const { python } = vueOf(component('<button @click="del xs">x</button>'), 'Shelf.vue');

        expect(python).toContain('nonlocal xs');
        expect(python).toContain('del xs');
    });

    it('hands a v-model None as undefined, an empty field, as Vue shows one', async () => {
        const root = document.createElement('div');
        const app = createApp(Unset);

        app.mount(root);
        await nextTick();
        expect(root.querySelector('input').value).toBe('');
        app.unmount();
    });

    it("follows the script's language, with none of its own", () => {
        expect(() => vueOf('<script setup lang="py">\nx = 1\n</script>\n\n<template lang="py"><p>{{ x }}</p></template>\n', 'A.vue')).toThrow(
            'the template of a Python component is Python, as its script says: it takes no lang (A.vue:5)'
        );
    });

    it('is found past a script whose text holds a <template>', () => {
        const { vue } = vueOf('<script setup lang="py">\nx = "<template>"\n</script>\n\n<template>{% if x %}<p>{{ x }}</p>{% endif %}</template>\n', 'A.vue');

        expect(vue).toContain('v-if=');
    });

    it('passes over a <template> a comment holds, outside it or in it', () => {
        const { vue } = vueOf('<script setup lang="py">\nx = 1\n</script>\n\n<!-- <template> -->\n<template><!-- The <template> holds an example -->{% if x %}<p>{{ x }}</p>{% endif %}</template>\n', 'A.vue');

        expect(vue).toContain('v-if=');
    });

    it.each(['lang = "py"', "lang='py'", 'lang=py'])('reads a script whose %s', (lang) => {
        expect(vueOf(`<script setup ${lang}>\nx = 1\n</script>\n\n<template>{% if x %}<p>{{ x }}</p>{% endif %}</template>\n`, 'A.vue').vue).toContain('v-if=');
    });

    it("takes a loop's key past the comments before its element", () => {
        const { vue } = vueOf(component('{% for x in xs %}\n<!-- a row --><!-- its key --><li :key="x">{{ x }}</li>{% endfor %}'), 'Shelf.vue');

        expect(vue).toMatch(/<template v-for="[^"]*" :key="[^"]*">\n<!-- a row --><!-- its key --><li>/);
    });

    it("leaves $event and $emit as they are in a handler's string", () => {
        const { python } = vueOf(component(`<button @click="label = '$event / $emit'; print($event, f'{$event.type} $emit')">x</button>`), 'Shelf.vue');

        expect(python).toContain("label = '$event / $emit'");
        expect(python).toContain(`print(_vy_event, f'{_vy_read_attr(_vy_event, "type")} $emit')`);
    });

    it("reads a setup's ref past a comprehension's or a lambda's own name of it", () => {
        const { python } = vueOf(
            '<script setup lang="py">\nfrom vue import ref\namount = ref(3)\n</script>\n\n<template><p>{{ amount + sum([amount for amount in [1, 2]]) + (lambda *amount: len(amount))(amount) }}</p></template>\n',
            'A.vue'
        );

        expect(python).toContain('_vy_unref(amount) + sum([amount for amount in [1, 2]]) + (lambda *amount: len(amount))(_vy_unref(amount))');
    });

    it('keeps each line of the .vue, a comment and a tag on two lines included', () => {
        const { python } = vueOf(component('{# one\n   two #}\n{% if xs %}<p>{{ xs[0] }}</p>{% endif %}'), 'Shelf.vue');

        // `{% if xs %}` is on the 8th line of the `.vue`.
        expect(python.split('\n').findIndex((line) => line.includes('_vy_truth((_vy_unref(xs)))')) + 1).toBe(8);
    });

    it('keeps each line of the .vue past tags of Jinja on several lines', () => {
        const tags = '{% if xs\n   and xs[0] %}<p>a</p>{% elif\n   xs %}<p>b</p>{% else\n%}<p>c</p>{% endif\n%}{% for x\n   in xs %}<b>{{ x }}</b>{% else\n%}<i>none</i>{% endfor\n%}<p>{{ xs[0] + 1 }}</p>';
        const { python, lines } = vueOf(component(tags), 'Shelf.vue');

        // `{{ xs[0] + 1 }}` is on the 13th line of the `.vue`, which its error names.
        expect(lines[python.split('\n').findIndex((line) => line.includes('[0] + 1'))]).toBe(13);
    });

    it("checks a prop of several types by Python's check alone, Vue's types kept for what they do, as Vue's compiler marks a type it cannot check", async () => {
        const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const shown = [];

        for (const amount of [7, 3]) {
            const root = document.createElement('div');
            const app = createApp(Unioned, { amount });

            app.mount(root);
            await nextTick();
            shown.push(root.querySelector('p').textContent);
            app.unmount();
        }
        expect(shown).toEqual(['7', '3']);
        expect(warned.mock.calls.map((one) => String(one[0])).filter((one) => one.includes('Invalid prop'))).toEqual(['[Vue warn]: Invalid prop: custom validator check failed for prop "amount".']);
        warned.mockRestore();
    });
});
