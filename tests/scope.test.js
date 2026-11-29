// A ref of a Python value gives back what it subscribed to when the scope it
// was made in ends, a component's when it unmounts: a store that outlives the
// component, changed later, wakes nothing of it. And a view of reactive() at
// the change that finds no reader of Vue's following it, which wakes none of
// its readers.
import { createApp, effect, effectScope, nextTick } from 'vue';
import { MARKS } from 'bryntime';
import { expect, it, vi } from 'vitest';

import 'vuython/bridge';
import Clicked from './fixtures/Clicked.vue';
import Followed from './fixtures/Followed.vue';
import Held from './fixtures/Held.vue';
import Leaving from './fixtures/Leaving.vue';
import Owner from './fixtures/Owner.vue';
import Stocked from './fixtures/Stocked.vue';
import Watcher from './fixtures/Watcher.vue';
import { rewritten } from './fixtures/rewritten.py';
import { storing_reads, whole_reads } from './fixtures/firsts.py';
import { got, popped } from './fixtures/fallbacks.py';
import { iterated } from './fixtures/keyed.py';
import { extended, updated } from './fixtures/prefixes.py';
import { refused } from './fixtures/refused.py';
import { viewed } from './fixtures/followed.py';
import { depths, derived, derived_list, fallback, forgotten, lenses, looked_up, own_names, own_ways, shelved } from './fixtures/instances.py';
import { found_again } from './fixtures/stood_for.py';

const $B = globalThis.__BRYTHON__;
const { ref } = $B.imported._vue;
const append = (items, value) => $B.$call($B.$getattr(items, 'append'), value);

const mounted = (component) => {
    const root = document.createElement('div');
    const app = createApp(component);

    app.mount(root);
    return { root, app };
};

it('gives its subscriptions back when its scope ends', () => {
    const items = $B.builtins.list.$factory([1]);
    const scope = effectScope();
    const held = scope.run(() => ref(items));
    let runs = 0;
    const reader = effect(() => {
        held.value;
        runs += 1;
    });

    append(items, 2);
    expect(runs).toBe(2);
    scope.stop();
    append(items, 3);
    expect(runs).toBe(2);
    reader.effect.stop();
});

it("gives a view's subscriptions back at the change after the components that read it unmount, once, and a store's still woken for those mounted", async () => {
    const { store } = $B.imported.stock;
    const rows = $B.$getitem(store, 'rows');
    // What a view of the store, and of its rows, follows: its own changes, and
    // the changes under it.
    const signed = () => [store, rows].map((one) => `${MARKS.get(one)?.owns.length ?? 0}/${MARKS.get(one)?.bumps.length ?? 0}`);

    const first = mounted(Stocked);
    const second = mounted(Stocked);

    await nextTick();
    expect(signed()).toEqual(['1/0', '0/1']);
    first.app.unmount();
    await nextTick();
    expect(signed()).toEqual(['1/0', '0/1']);
    append(rows, 'fig');
    await nextTick();
    expect(second.root.textContent).toBe("['pear', 'fig'] 1");
    second.app.unmount();
    for (const n of [1, 2]) {
        $B.$setitem(store, 'changes', n);
        append(rows, `fig${n}`);
    }
    expect(signed()).toEqual(['0/0', '0/0']);

    const third = mounted(Stocked);

    await nextTick();
    expect(signed()).toEqual(['1/0', '0/1']);
    third.app.unmount();
});

it("wakes none of a view's other readers when one of them unmounts", async () => {
    const { rows, updates } = $B.imported.shared;
    const owner = mounted(Owner);
    const watcher = mounted(Watcher);

    await nextTick();
    owner.app.unmount();
    await nextTick();
    expect([watcher.root.textContent, updates.length]).toEqual(['1 0 0', 0]);
    append(rows, 'fig');
    await nextTick();
    expect([watcher.root.textContent, updates.length]).toEqual(['2 1 1', 1]);
    watcher.app.unmount();
});

it('reads a view at the call of a method taken off it, as Vue reads at the call of its own, and nothing at the call of one that changes it', () => {
    void Held;
    const { state, captured, log, runs } = $B.imported.held;
    const shown = () => $B.builtins.repr(captured.value);

    expect(shown()).toBe("['pear', 2, 2, 2, 2, 1]");
    $B.$setitem(state, 'label', 'apple');
    $B.$setitem(state, 'more', 0);
    append($B.$getitem(state, 'tags'), 'a');
    expect(shown()).toBe("['apple', 3, 3, 3, 3, 2]");
    append(log, 0);
    expect(runs.length).toBe(1);
});

it('hands what a method that changes a view hands back of what it holds through the view, as Vue hands a reactive child', () => {
    const { filed, picked, handed } = $B.imported.held;

    expect([$B.builtins.repr(handed), picked.value]).toEqual(['[True, True, True, True]', 'pear']);
    $B.$setitem($B.$getitem(filed, 'child'), 'label', 'apple');
    expect(picked.value).toBe('apple');
});

it("hands back get's default of a key a dict holds not as the caller handed it, as the dict does, and what it holds through the view", () => {
    expect([...got()]).toEqual([true, true, true, true, true]);
});

it("hands back pop's default of a key a dict holds not as the caller handed it, as the dict does, and what it held through the view", () => {
    expect([...popped()]).toEqual([true, true]);
});

// What CPython's list holds after the same writes.
it('extends a list through its view item by item, as CPython does, what came before an error kept, the list itself at once', () => {
    expect([...extended()]).toEqual(['[1, 7]', '[1, 8]', '[1, 1]']);
});

// What CPython's dict holds, and raises, after the same writes.
it('updates a dict through its view pair by pair, as CPython does, what came before an error kept, an object of JavaScript\'s as the dict reads it', () => {
    expect([...updated()]).toEqual([
        "{'a': 1, 'x': 7}",
        "{'a': 1, 'y': 8}",
        'ValueError: dictionary update sequence element #1 has length 3; 2 is required',
        'TypeError: object is not iterable',
        'TypeError: update expected at most 1 argument, got 2',
        true
    ]);
});

// What CPython 3.14 says of the set itself.
it("views an instance and a set as Vue's reactive() views an object and a Set, named as what it follows, a ref an attribute holds read and written through", () => {
    expect([...viewed()]).toEqual([
        'Box',
        ...Array(5).fill(true),
        5,
        7,
        'box',
        true,
        6,
        'set',
        true,
        true,
        true,
        [1, 2, 4],
        "unsupported operand type(s) for |=: 'set' and 'list'",
        true,
        true
    ]);
});

it.each([
    ['plus', '1 0 0 2 1'],
    ['put', '1 1 1 2 1'],
    ['tag', '0 0 0 3 0'],
    ['refuse', '0 0 0 2 0']
])("follows an instance written through its attribute, its method or read through its property, and a set, as Vue follows an object and a Set (%s)", async (button, shown) => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { root, app } = mounted(Followed);

    await nextTick();
    expect(root.querySelector('p').textContent).toBe('0 0 0 2 0');
    root.querySelector(`button.${button}`).click();
    await nextTick();
    expect(root.querySelector('p').textContent).toBe(shown);
    app.unmount();
    warned.mockRestore();
});

it("hands back what a write through readonly() would, and raises what it would raise, writing nothing, with Vue's warning once tried, as Vue's readonly array's pop() reads what it leaves", () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect([...refused()]).toEqual([true, 2, true, 'fallback', 2, 'kept', 'n', 'IndexError', 'ValueError', 'KeyError', 'KeyError', 'IndexError', 'ValueError', '[[1], 2]', "{'child': [1], 'n': 2}"]);
    expect(warned.mock.calls.map((one) => String(one[0])).filter((one) => /(Extend|Set) operation/.test(one)).length).toBe(2);
    warned.mockRestore();
});

it("makes a view of an instance an instance of its class, as Vue's proxy keeps the object's prototype, super() and isinstance() taking it, none of its class's code run to make it", () => {
    expect([...derived()]).toEqual(['APPLE', true, true, true, 'apple!', 'own', "{'name': 'apple', 'kind': 'own'}", ['plum'], ['Album']]);
});

it('reads what an instance holds through its view whatever its name, as Vue keeps its own names apart', () => {
    expect([...own_names()]).toEqual(['apple/plum/fig', 'apple']);
});

it("writes through readonly() by the instance's own __setitem__ and __delitem__, handed the view, each write ignored with Vue's warning, and raises CPython's error where it has none", () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect([...shelved()]).toEqual([['pear', 'plum'], 'pear', "'Plain' object does not support item assignment", "'Plain' object doesn't support item deletion", ['apple']]);
    expect(warned.mock.calls.map((one) => String(one[0])).filter((one) => /operation on key/.test(one))).toEqual([
        '[Vue warn] Set operation on key "0" failed: target is readonly.',
        '[Vue warn] Delete operation on key "1" failed: target is readonly.'
    ]);
    warned.mockRestore();
});

it("watches a view of an instance as Vue's traverse() reads an object's keys, a ref an attribute holds at one level too, a slot deep", () => {
    expect([...depths()]).toEqual([1, 1, 1, 1]);
});

it("makes a ref of an attribute of a view of an instance, and one of each, as Vue's toRef() and toRefs() of an object", () => {
    expect([...lenses()]).toEqual(['pear', 3, 'apple', ['held', 'label'], 'apple', 2, 5, '{}']);
});

it("keeps in no table of the module's a class a setup makes at each mount, which would keep it and what it holds", () => {
    expect([...forgotten()]).toEqual([0, 0]);
});

it("holds what a class's __getattr__ hands as any attribute, followed through reactive(), read-only through readonly()", () => {
    expect([...fallback()]).toEqual([1, true, true, 2, 'AttributeError']);
});

it("reads and writes an instance its class's own way, its __getattribute__ and its __setattr__", () => {
    expect([...own_ways()]).toEqual(['APPLE', 'APPLE', 'APPLE', 'plum', 'plum']);
});

it("follows all of an instance its class reads its own way, a property's list changed waking its reader", () => {
    expect([...looked_up()]).toEqual([1, 2]);
});

it("reads and writes what a class derived from a list adds as an instance's own, its method handed the view, through readonly() refused with Vue's warning", () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect([...derived_list()]).toEqual(['fruit', 'pear', 1, 'fruit', 1, 2, 'kept']);
    expect(warned.mock.calls.map((one) => String(one[0])).filter((one) => /operation/.test(one))).toEqual([
        '[Vue warn] Append operation on key "apple" failed: target is readonly.',
        '[Vue warn] Set operation on key "label" failed: target is readonly.'
    ]);
    warned.mockRestore();
});

it("finds again in a view of a set or a list what it hands, as Vue's has(), delete(), includes() and indexOf() find what a proxy stands for", () => {
    expect([...found_again()]).toEqual([true, 0, 0, true, 0, 0, true, 0, 1, true, 1, 0]);
});

it("walks a dict by its keys as it holds them, a ref among them, as keys() hands them", () => {
    expect([...iterated()]).toEqual([true, 'apple', true, true, 'apple', true]);
});

it("reads and writes a dict's key of the class slice as a key, as the dict does", () => {
    const { by_slice } = $B.imported.held;

    expect($B.builtins.repr($B.$call(by_slice))).toBe('[7, 7, True]');
});

it("wakes no reader of a list a view is in when the view's repr or an == reads it for the first time, a read changing nothing", () => {
    expect([...whole_reads()]).toEqual([1, 1]);
});

it('wakes no reader of a list a view is in when a method of the view that stores is taken off it for the first time', () => {
    expect([...storing_reads()]).toEqual([1, 1, 1, 1, 1]);
});

it('keeps waking an effect that writes what it reads, its own write told it not, as Vue keeps it', () => {
    expect([...rewritten()]).toEqual([1, 3]);
});

it('holds nothing for long of a view a handler read', async () => {
    const { basket } = $B.imported.shared;
    const clicked = mounted(Clicked);

    clicked.root.querySelector('button').click();
    await nextTick();
    expect(clicked.root.textContent).toBe('1');
    clicked.app.unmount();
    for (const one of ['kiwi', 'lime']) append(basket, one);
    expect(MARKS.get(basket)?.owns.length ?? 0).toBe(0);
});

it('reads a prop that a component reads for the first time once its scope ended, as Vue does', () => {
    const errors = [];
    let saved = 'untouched';
    const app = createApp(Leaving, { label: 'pear', record: (label) => (saved = label) });

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    app.mount(document.createElement('div'));
    app.unmount();
    expect([saved, errors]).toEqual(['pear', []]);
});
