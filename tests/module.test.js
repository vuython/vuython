// What JavaScript imports of a `.py`, and what `inspect` logs.
import { createApp, nextTick } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';

import * as pantry from './fixtures/pantry.py';
import { label, largest, found } from './fixtures/branched.py';
import { new as make, eval as evaluated, café } from './fixtures/reserved.py';
import { new as fresh, café as plum } from './fixtures/words.py';
import { bump, report } from './fixtures/tracked.py';
import Inspected from './fixtures/Inspected.vue';

afterEach(() => vi.restoreAllMocks());

it('hands JavaScript what its __all__ declares, its refs as they are', () => {
    expect(Object.keys(pantry)).toEqual(expect.arrayContaining(['add', 'count', 'items', 'total']));
    expect('helper' in pantry).toBe(false);
    pantry.add('pen', 2);
    pantry.add('ink', 3);
    expect(pantry.count.value).toBe(2);
    expect(pantry.total()).toBe(5);
});

it('hands JavaScript a name the module binds in a branch, a loop or a try, as Python imports it', () => {
    expect([label(), largest, found]).toEqual(['compact', 'large', 'kept']);
});

it('hands JavaScript a name it reserves as a binding, `new`, or that is not ASCII, under its Python name', () => {
    expect([make(), evaluated, café, fresh(), plum]).toEqual(['pear', 'fig', 'kiwi', 'lime', 'plum']);
});

it("hands a watcher's on_track and on_trigger Vue's event if they take it, as Vue's own", () => {
    bump();
    expect(report()).toEqual(['track', 'effect', 'trigger', 'track']);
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
        ["{'label': 'pear'}"],
        ['1', "['a']"],
        ['1', "['a', 'b']"],
        ["{'label': 'apple'}"]
    ]);
});
