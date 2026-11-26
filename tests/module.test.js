// What JavaScript imports of a `.py`, and what `inspect` logs.
import { createApp, nextTick } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';

import * as cart from './fixtures/cart.py';
import Inspected from './fixtures/Inspected.vue';

afterEach(() => vi.restoreAllMocks());

it('hands JavaScript what its __all__ declares, its refs as they are', () => {
    expect(Object.keys(cart)).toEqual(expect.arrayContaining(['add', 'count', 'items', 'total']));
    expect('helper' in cart).toBe(false);
    cart.add('pen', 2);
    cart.add('ink', 3);
    expect(cart.count.value).toBe(2);
    expect(cart.total()).toBe(5);
});

it('logs what inspect is handed as Python writes it, again at each change', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const root = document.createElement('div');
    const app = createApp(Inspected);

    app.mount(root);
    await nextTick();
    for (const button of root.querySelectorAll('button')) {
        button.click();
        await nextTick();
    }
    app.unmount();
    expect(log.mock.calls).toEqual([
        ['0', "['a']"],
        ['1', "['a']"],
        ['1', "['a', 'b']"]
    ]);
});
