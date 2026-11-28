// A ref of a Python value gives back what it subscribed to when the scope it
// was made in ends, a component's when it unmounts: a store that outlives the
// component, changed later, wakes nothing of it.
import { effect, effectScope } from 'vue';
import { expect, it } from 'vitest';

import 'vuython/bridge';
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
