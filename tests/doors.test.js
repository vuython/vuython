// None and undefined at each door between Python and Vue, as the engine pairs
// them: what JavaScript reads of Python's None, undefined; what Python reads of
// JavaScript's undefined, None.
import { createApp, h, nextTick, provide, ref, shallowRef } from 'vue';
import { expect, it, vi } from 'vitest';

import 'vuython/bridge';
import Doors from './fixtures/Doors.vue';
import Modeled from './fixtures/Modeled.vue';
import { called, crossings, kept, nones, refs, read_by_python, scopes, stored, unref_of, watched } from './fixtures/doors.py';

it('hands JavaScript None as undefined, the value of a ref, a shallow_ref, a computed and a custom_ref, which Python reads None', () => {
    expect([...refs].map((one) => one.value)).toEqual([undefined, undefined, undefined, undefined]);
    expect([...read_by_python()]).toEqual([true, true, true, true]);
});

it("hands Python JavaScript's undefined as None, through unref", () => {
    expect(unref_of(shallowRef(undefined))).toBe(true);
});

it('hands JavaScript a view as the container it follows, followed as it is read, as Vue hands its proxy', () => {
    expect([...crossings()]).toEqual([
        '{"label":"apple","rows":[1]}',
        '{"label":"apple","rows":[1]}',
        'label,rows',
        '{"label":"pear","rows":[1]}',
        '{"label":"apple","rows":[1]}'
    ]);
});

it("reads a watcher's options of None as left out, as Vue reads undefined", () => {
    expect(watched()).toBe("['once', 'once']");
});

it("reads a model's get and set of None as left out, as Vue reads undefined: the prop read and written as it is", async () => {
    const root = document.createElement('div');
    const app = createApp(Modeled, { label: 'pear' });

    app.mount(root);
    await nextTick();
    expect(root.querySelector('p').textContent).toBe('pear');
    root.querySelector('button').click();
    await nextTick();
    expect(root.querySelector('p').textContent).toBe('apple');
    app.unmount();
});

it("reads a scope's flag as Python reads it, None left out: the scopes of a parent stopped with it, unless detached", () => {
    expect([...scopes()]).toEqual([false, false, false, false, true]);
});

it('hands Vue None as undefined to make it reactive or mark it raw, which leaves it None', () => {
    expect([...nones()]).toEqual([true, true, true, true, true, false]);
});

it('injects with no default as Vue does, warning that nothing provides the key', () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { inject } = globalThis.__BRYTHON__.imported._vue;
    const app = createApp({
        setup() {
            inject('absent');
            return () => h('p');
        }
    });

    app.mount(document.createElement('div'));
    expect(warned.mock.calls.map((one) => String(one[0])).some((one) => one.includes('injection "absent" not found'))).toBe(true);
    app.unmount();
    warned.mockRestore();
});

it("keeps an object of JavaScript's Python writes into a ref, a computed or a custom ref as it is, as Vue's ref keeps one", () => {
    expect([...stored()]).toEqual([true, true, true, true, true]);
});

it("leaves a value of Python that nothing changes as it is, made reactive or readonly, with Vue's warning, as Vue leaves one it cannot make so", () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect([...kept()]).toEqual(Array(8).fill(true));
    expect(warned.mock.calls.map((one) => String(one[0])).filter((one) => one.includes('value cannot be made reactive: 1.5')).length).toBe(2);
    warned.mockRestore();
});

it("checks a call of Vue's functions as Python checks one of its signature, at the call, a keyword taken for a positional argument", () => {
    expect([...called()]).toEqual([
        "TypeError: on_mounted() missing 1 required positional argument: 'hook'",
        "TypeError: on_scope_dispose() missing 1 required positional argument: 'fn'",
        'TypeError: is_ref() takes 1 positional argument but 2 were given',
        "TypeError: watch() got an unexpected keyword argument 'deeep'. Did you mean: 'deep'?",
        "TypeError: inject() missing 1 required positional argument: 'key'",
        "TypeError: use_model() got an unexpected keyword argument 'gets'. Did you mean: 'get'?",
        3
    ]);
});

it('hands a listener, an injection and what a parent reads None as undefined, and an injection of undefined None', async () => {
    let heard = 'none';
    const exposed = ref(null);
    const root = document.createElement('div');
    const app = createApp({
        setup() {
            provide('given', undefined);
            return () => h(Doors, { ref: exposed, onDone: (value) => (heard = value) });
        }
    });

    app.mount(root);
    await nextTick();
    expect([heard, root.textContent, exposed.value.nothing, exposed.value.given_is_none]).toEqual([undefined, 'undefined', undefined, true]);
    app.unmount();
});
