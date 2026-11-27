// Each way Python binds a name in a function, the setup's: read by the
// template, written by a handler, None, shown empty, while it holds no value,
// as CPython has each.
import { createApp, nextTick } from 'vue';
import { expect, it } from 'vitest';

import Names from './fixtures/Names.vue';

it('reads and writes every name the setup binds, as Python binds it', async () => {
    const root = document.createElement('div');
    const app = createApp(Names);
    const errors = [];
    const shown = () => [...root.querySelectorAll('li')].map((li) => li.textContent);

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    app.mount(root);
    await nextTick();
    expect(errors).toEqual([]);
    // `g: str` binds no value, `except … as j` unbinds `j` at its end, `del s`
    // unbinds `s`, and `y` is set in a branch never taken.
    expect(shown()).toEqual([
        'assign', 'b', 'c', "['d1', 'd2']", '2', 'annotated', '',
        'for', 'with', '', 'except', 'not handed to JavaScript', 'walrus', 'comprehension',
        'o', "['p1', 'p2']", "{'y': 2}", '', 'def', 'class',
        'in while', 'in try', '', '0'
    ]);

    // A handler writes each name that holds a value: one that holds none,
    // `nonlocal` in the handler, Brython reads as undefined before it is set.
    root.querySelector('button').click();
    await nextTick();
    expect(errors).toEqual([]);
    expect(shown()).toEqual([
        'A', 'B', 'C', 'D', 'E', 'F', '',
        'H', 'I', '', 'K', 'L', 'M', 'N',
        'O', 'P', 'Q', '', 'def', 'class',
        'W', 'X', '', '1'
    ]);
    app.unmount();
});
