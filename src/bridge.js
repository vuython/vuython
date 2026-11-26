// What every compiled component imports, on Bryntime's engine: Vue's
// composition API under its Python names, published as the Python module
// `vue`, and the helpers the template's functions call, as `_vuython`.
import * as Vue from 'vue';
import { registerModule, pyError, pyExport, pyHandler, pyStr, pyEntries, plainData, track, unsubscribe, NONE } from 'bryntime';

export { withNamespace, pyError, jsCall } from 'bryntime';

const $B = globalThis.__BRYTHON__;
const _b_ = $B.builtins;

// A Python call from JavaScript.
const call = (fn, ...args) => $B.$call(fn, ...args);
const isPyCallable = (value) => value !== null && value !== undefined && value !== NONE && _b_.callable(value) === true;

// The keywords a Python call handed, `watch(count, show, immediate=True)`.
function keywordsOf(args) {
    const last = args[args.length - 1];
    const keywords = last !== null && typeof last === 'object' && last[$B.KW] ? last[$B.KW][0] : null;

    return keywords === null ? [args, {}] : [args.slice(0, -1), Object.fromEntries(Object.entries(keywords))];
}

// `ref(value)`: Vue's ref of a Python value, which Bryntime follows, so that a
// change in place, `items.value.append(x)`, is a change of the ref, as Vue's
// own reactive arrays and objects are.
// Its subscriptions are given back when the scope it was made in ends, the
// component's: a value that outlives the component, a store's, keeps none.
function ref(value = NONE) {
    let held = value;
    let wake = () => {};
    const bump = () => wake();
    const owner = [];

    track(held, bump, owner);
    if (Vue.getCurrentScope()) Vue.onScopeDispose(() => unsubscribe(owner));
    return Vue.customRef((read, trigger) => {
        wake = trigger;
        return {
            get() {
                read();
                return held;
            },
            set(next) {
                held = next;
                track(held, bump, owner);
                trigger();
            }
        };
    });
}

// `computed(fn)`: Vue's computed of a Python function, what it hands back
// followed as a ref's value is, so that a list or a dict changed in place, the
// same object, wakes its readers, where Vue's own would tell nobody.
function computed(fn) {
    const inner = Vue.computed(() => call(fn));
    let wake = () => {};
    const bump = () => wake();
    const owner = [];

    if (Vue.getCurrentScope()) Vue.onScopeDispose(() => unsubscribe(owner));
    return Vue.customRef((read, trigger) => {
        wake = trigger;
        return {
            get() {
                const value = inner.value;

                if (value !== bump.held) track(value, bump, owner);
                read();
                return value;
            },
            set(next) {
                inner.value = next;
            }
        };
    });
}

// Vue's options of a watcher, all of them, under their Python names:
// `watch(items, show, deep=True)`, a hook a Python function.
const WATCH_OPTIONS = { immediate: 'immediate', deep: 'deep', flush: 'flush', once: 'once', on_track: 'onTrack', on_trigger: 'onTrigger' };

function watchOptions(keywords, name) {
    const options = {};

    for (const [key, value] of Object.entries(keywords)) {
        if (!WATCH_OPTIONS[key]) $B.RAISE(_b_.TypeError, `${name}() got an unexpected keyword argument '${key}'`);
        options[WATCH_OPTIONS[key]] = key.startsWith('on_') ? (event) => call(value, event) : value;
    }
    return options;
}

// A source Vue watches: a ref as it is, a function of Python's called, a list
// of them each.
const source = (value) => (Array.isArray(value) ? value.map(source) : Vue.isRef(value) ? value : () => call(value));

const api = {
    ref,
    shallow_ref: (value = NONE) => Vue.shallowRef(value),
    trigger_ref: (value) => Vue.triggerRef(value),
    computed,
    is_ref: (value) => Vue.isRef(value),
    unref: (value) => Vue.unref(value),
    watch(...args) {
        const [[from, then], keywords] = keywordsOf(args);

        return Vue.watch(source(from), (now, before) => call(then, now, before ?? NONE), watchOptions(keywords, 'watch'));
    },
    watch_effect(...args) {
        const [[fn], keywords] = keywordsOf(args);

        return Vue.watchEffect(() => call(fn), watchOptions(keywords, 'watch_effect'));
    },
    on_before_mount: (fn) => Vue.onBeforeMount(() => call(fn)),
    on_mounted: (fn) => Vue.onMounted(() => call(fn)),
    on_before_update: (fn) => Vue.onBeforeUpdate(() => call(fn)),
    on_updated: (fn) => Vue.onUpdated(() => call(fn)),
    on_before_unmount: (fn) => Vue.onBeforeUnmount(() => call(fn)),
    on_unmounted: (fn) => Vue.onUnmounted(() => call(fn)),
    next_tick: (fn = NONE) => (isPyCallable(fn) ? Vue.nextTick(() => call(fn)) : Vue.nextTick()),
    provide: (key, value) => Vue.provide(key, value),
    inject: (key, fallback = NONE) => Vue.inject(key, fallback)
};

registerModule('vue', api);

// The template's own: a ref read as its value, what `{{ }}` shows, a value
// as the page's attributes take it, Python's truth, and what `v-for` walks.
registerModule('_vuython', {
    unref: (value) => Vue.unref(value),
    text: (value) => (value === NONE || value === undefined || value === null ? '' : typeof value === 'string' ? value : pyStr(value)),
    plain: (value) => (value === NONE ? undefined : plainData(value)),
    truth: (value) => $B.$bool(value),
    each: (value) => (Array.isArray(value) ? value : _b_.list.$factory(value)),
    handle: (fn, event) => pyHandler(fn)(event)
});

// A module's own namespace, published under its Python name before its body
// runs, so that another module's `import` finds it.
export function moduleNamespace(name) {
    const namespace = { js: globalThis };

    registerModule(name, namespace);
    return namespace;
}

// What JavaScript imports of a module: crossed as Bryntime exports it.
export function exported(namespace, name) {
    return pyExport(namespace[name], `${name}() — ${namespace.__name__}`);
}

// A function of the template's, called as Vue renders: what it raises, an
// `Error` with its Python message and its line, as every other door hands it.
const rendered = (fn) => (...args) => {
    try {
        return call(fn, ...args);
    } catch (error) {
        throw pyError(error);
    }
};

// A component's setup, as its `<script setup>` calls it: what it hands the
// template, each of its functions called from JavaScript, a handler cut to the
// arguments it takes, a ref as it is.
export const setupOf = (namespace) => (props, emit) => {
    const out = {};

    for (const [key, value] of pyEntries(call(namespace.__setup__, props, emit))) {
        out[key] = key.startsWith('_vy_h') ? pyHandler(value) : typeof value === 'function' && !Vue.isRef(value) ? rendered(value) : value;
    }
    return out;
};
