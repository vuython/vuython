// Vue's API a `<script setup>` calls, as its reference lists it (vuejs.org/api:
// Reactivity Core, Utilities and Advanced, Lifecycle Hooks, Dependency
// Injection, Helpers, and nextTick): each in Vue, and in `vue` under its
// Python name.
import * as Vue from 'vue';
import { expect, it, vi } from 'vitest';

import * as vue from '../src/vue.py';
import { held, write } from './fixtures/frozen.py';

const REFERENCE = [
    'ref', 'computed', 'reactive', 'readonly', 'watchEffect', 'watchPostEffect', 'watchSyncEffect', 'watch', 'onWatcherCleanup',
    'isRef', 'unref', 'toRef', 'toValue', 'toRefs', 'isProxy', 'isReactive', 'isReadonly',
    'shallowRef', 'triggerRef', 'customRef', 'shallowReactive', 'shallowReadonly', 'toRaw', 'markRaw', 'effectScope', 'getCurrentScope', 'onScopeDispose',
    'onMounted', 'onUpdated', 'onUnmounted', 'onBeforeMount', 'onBeforeUpdate', 'onBeforeUnmount', 'onErrorCaptured', 'onRenderTracked', 'onRenderTriggered', 'onActivated', 'onDeactivated', 'onServerPrefetch',
    'provide', 'inject', 'hasInjectionContext',
    'useAttrs', 'useSlots', 'useModel', 'useTemplateRef', 'useId',
    'nextTick'
];

const snake = (name) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

it("has each of Vue's composition API under its Python name", () => {
    expect(REFERENCE.filter((name) => !(name in Vue))).toEqual([]);
    expect(REFERENCE.map(snake).filter((name) => !(name in vue))).toEqual([]);
});

it('ignores each write through readonly() with Vue\'s warning, as Vue does', () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(write()).toBe("{'count': 0, 'items': [1], 'row': {'n': 1}}");
    expect(warned.mock.calls.map(([message]) => message)).toEqual([
        '[Vue warn] Set operation on key "count" failed: target is readonly.',
        '[Vue warn] Delete operation on key "count" failed: target is readonly.',
        '[Vue warn] Append operation on key "2" failed: target is readonly.',
        `[Vue warn] Update operation on key "{'count': 2}" failed: target is readonly.`,
        ...Array(4).fill('[Vue warn] Set operation on key "n" failed: target is readonly.')
    ]);
    warned.mockRestore();
});

// What a dict's get, copy, values and items hand back is read through the
// view as an item is: reactive, read-only, or, shallow, what the view it reads
// through hands, the container itself of none, as Vue's.
it('hands back through get what an item read hands back', () => {
    expect(held()).toEqual([true, true, true, false]);
});
