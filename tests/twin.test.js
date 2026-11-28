// Components written in Python against the same written in JavaScript, both
// mounted by Vue: the same page at first, then after each gesture in turn, a
// click on each button and name, a text typed in each field, each box and
// radio checked, each list's last option picked; and the same warnings of
// Vue's.
import { createApp, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';

import Api from './fixtures/Api.vue';
import ApiJs from './fixtures/ApiJs.vue';
import Counter from './fixtures/Counter.vue';
import CounterJs from './fixtures/CounterJs.vue';
import Declared from './fixtures/Declared.vue';
import DeclaredJs from './fixtures/DeclaredJs.vue';
import Directives from './fixtures/Directives.vue';
import DirectivesJs from './fixtures/DirectivesJs.vue';
import Effects from './fixtures/Effects.vue';
import EffectsJs from './fixtures/EffectsJs.vue';
import Forms from './fixtures/Forms.vue';
import Makers from './fixtures/Makers.vue';
import MakersJs from './fixtures/MakersJs.vue';
import Picker from './fixtures/Picker.vue';
import PickerJs from './fixtures/PickerJs.vue';
import FormsJs from './fixtures/FormsJs.vue';
import Reactivity from './fixtures/Reactivity.vue';
import ReactivityJs from './fixtures/ReactivityJs.vue';
import Shelf from './fixtures/Shelf.vue';
import ShelfJs from './fixtures/ShelfJs.vue';
import Slots from './fixtures/Slots.vue';
import SlotsJs from './fixtures/SlotsJs.vue';
import Todos from './fixtures/Todos.vue';
import TodosJs from './fixtures/TodosJs.vue';
import Tree from './fixtures/Tree.vue';
import TreeJs from './fixtures/TreeJs.vue';

const settle = async () => {
    for (let i = 0; i < 4; i++) await nextTick();
};

async function pages(component) {
    const root = document.createElement('div');
    const app = createApp(component);
    const seen = [];
    const warned = [];
    let failed = null;

    app.config.errorHandler = (error) => (failed ??= error);
    app.config.warnHandler = (message) => warned.push(message);
    document.body.append(root);
    app.mount(root);
    await settle();
    seen.push(root.innerHTML);

    const typed = (one, text) => () => {
        one.value = text;
        one.dispatchEvent(new Event('input'));
        one.dispatchEvent(new Event('change'));
    };
    const gestures = [
        ...[...root.querySelectorAll('button, .name, li')].map((one) => () => one.click()),
        ...[...root.querySelectorAll('input:not([type]), input[type=number]')].map((one) => typed(one, one.type === 'number' ? '21' : 'an')),
        ...[...root.querySelectorAll('input[type=checkbox], input[type=radio]')].map((one) => () => one.click()),
        ...[...root.querySelectorAll('select')].map((one) => () => {
            one.options[one.options.length - 1].selected = true;
            one.dispatchEvent(new Event('change'));
        }),
        ...[...root.querySelectorAll('button')].map((one) => () => one.click())
    ];

    for (const gesture of gestures) {
        gesture();
        await settle();
        seen.push(root.innerHTML);
    }
    app.unmount();
    root.remove();
    if (failed) throw failed;
    return [...seen, `warnings: ${warned.join(' | ')}`];
}

describe('a component in Python', () => {
    it.each([
        ['a counter: a ref, computed, v-if, v-for and its index, a class of a dict', Counter, CounterJs],
        ['forms: v-model of text, a box, boxes of a list, radios, a multiple select, a number, an item of a reactive dict', Forms, FormsJs],
        ['a tree: a component imported, itself again, props in snake_case followed in the child, emits passed up, a template ref, global', Tree, TreeJs],
        ['effects: watch, an async watch_effect, a lambda handler, __js__, v-else-if, a style of a dict', Effects, EffectsJs],
        ['slots: scoped ones, their props destructured, nested, defaulted and the rest, or whole, their fallback, the parent\'s own names in them', Slots, SlotsJs],
        ['computed: the list or the dict it hands back changed in place, by a v-model or a handler', Todos, TodosJs],
        ['declarations: props typed, defaulted, validated, cast from their absence; define_model, three of them, one read and written through its get and set; define_expose, read by the parent', Declared, DeclaredJs],
        ['the rest of the API: use_id, use_template_ref, custom_ref, to_value, on_watcher_cleanup, directives of the script, a ref a function of its own made', Api, ApiJs],
        ['a prop the same object in the child, which `is` and `id()` know, changed in place there, emitted back', Picker, PickerJs],
        ["a ref known by its import from vue, under another name too, and a function of the script's own named ref, which makes none", Makers, MakersJs],
        ['the rest of the reactivity: readonly, shallow_reactive, shallow_readonly, mark_raw, to_raw, to_refs, to_ref of a key not there yet, watch down to a depth, an == that reads all of a view, is_reactive and the others, use_model', Reactivity, ReactivityJs],
        ['directives: the names of Python an attribute, an event and a slot take, `:[name]`, `@[name]` and `#[name]`; v-on and v-bind of a dict; :is of a component the script imports, read by the template and the script', Directives, DirectivesJs],
        ['the template: filters called as Python calls them, a dot that finds a key read and written, a loop filtered and its else, elif, a value in an attribute, a comment on two lines, raw', Shelf, ShelfJs]
    ])('renders as its JavaScript twin: %s', async (_, python, javascript) => {
        const got = await pages(python);

        expect(got).toEqual(await pages(javascript));
        expect(new Set(got).size).toBeGreaterThan(2);
    });
});
