// A ref of a Python value gives back what it subscribed to when the scope it
// was made in ends, a component's when it unmounts: a store that outlives the
// component, changed later, wakes nothing of it. And a view of reactive() when
// the components that read it unmount.
import { createApp, effect, effectScope, nextTick } from 'vue';
import { MARKS } from 'bryntime';
import { expect, it } from 'vitest';

import 'vuython/bridge';
import Stocked from './fixtures/Stocked.vue';
import { got } from './fixtures/fallbacks.py';
import { whole_reads } from './fixtures/firsts.py';

const $B = globalThis.__BRYTHON__;
const { ref } = $B.imported._vue;

it('gives its subscriptions back when its scope ends', () => {
    const items = $B.builtins.list.$factory([1]);
    const append = (value) => $B.$call($B.$getattr(items, 'append'), value);
    const scope = effectScope();
    const held = scope.run(() => ref(items));
    let runs = 0;
    const reader = effect(() => {
        held.value;
        runs += 1;
    });

    append(2);
    expect(runs).toBe(2);
    scope.stop();
    append(3);
    expect(runs).toBe(2);
    reader.effect.stop();
});

it("hands back get's default of a key a dict holds not as the caller handed it, as the dict does, and what it holds through the view", () => {
    expect([...got()]).toEqual([true, true, true, true, true]);
});

it("wakes no reader of a list a view is in when the view's repr or an == reads it for the first time, a read changing nothing", () => {
    expect([...whole_reads()]).toEqual([1, 1]);
});

it("gives a view's subscriptions back when the components that read it unmount, and a store's still woken for those mounted", async () => {
    const { store } = $B.imported.stock;
    const rows = $B.$getitem(store, 'rows');
    // What a view of the store, and of its rows, follows: its own changes, and
    // the changes under it.
    const signed = () => [store, rows].map((one) => `${MARKS.get(one)?.owns.length ?? 0}/${MARKS.get(one)?.bumps.length ?? 0}`);
    const mounted = () => {
        const root = document.createElement('div');
        const app = createApp(Stocked);

        app.mount(root);
        return { root, app };
    };

    const first = mounted();
    const second = mounted();

    await nextTick();
    expect(signed()).toEqual(['2/0', '0/1']);
    first.app.unmount();
    await nextTick();
    expect(signed()).toEqual(['1/0', '0/1']);
    $B.$call($B.$getattr(rows, 'append'), 'fig');
    await nextTick();
    expect(second.root.textContent).toBe("['pear', 'fig'] 1");
    second.app.unmount();
    expect(signed()).toEqual(['0/0', '0/0']);
    mounted().app.unmount();
    expect(signed()).toEqual(['0/0', '0/0']);
});
