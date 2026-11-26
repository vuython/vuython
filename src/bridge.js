// What every compiled component imports, on Bryntime's engine: Vue's
// composition API under its Python names, published as the Python module
// `_vue`, which `vue.py` hands on, and the helpers the template's functions
// call, as `_vuython`.
import * as Vue from 'vue';
import { lent, registerModule, pyError, pyExport, pyHandler, pyStr, pyEntries, pyData, plainData, scheduleAsync, track, trackAlone, unsubscribe, NONE } from 'bryntime';

export { withNamespace, pyError, jsCall } from 'bryntime';

const $B = globalThis.__BRYTHON__;
const _b_ = $B.builtins;

// A Python call from JavaScript, what it raises an `Error` with its Python
// message and its line, as every other door hands it; a callback's, its
// coroutine run on Brython's loop.
const call = (fn, ...args) => {
    try {
        return $B.$call(fn, ...args);
    } catch (error) {
        throw pyError(error);
    }
};
const run = (where) => (fn, ...args) => scheduleAsync(call(fn, ...args), where);
const isPyCallable = (value) => value !== null && value !== undefined && value !== NONE && _b_.callable(value) === true;

// The keywords a Python call handed, `watch(count, show, immediate=True)`.
function keywordsOf(args) {
    const last = args[args.length - 1];
    const keywords = last !== null && typeof last === 'object' && last[$B.KW] ? last[$B.KW][0] : null;

    return keywords === null ? [args, {}] : [args.slice(0, -1), Object.fromEntries(Object.entries(keywords))];
}

// `ref(value)`: Vue's ref of a Python value, which Bryntime follows, so that a
// change in place, `items.value.append(x)`, is a change of the ref, as Vue's
// own reactive arrays and objects are. What Vue writes in it, the array a
// `v-model` of checkboxes makes, is Python's again, a list.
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
                held = pyData(next);
                track(held, bump, owner);
                trigger();
            }
        };
    });
}

// What reads a value Vue hands on, a computed's or a prop's: the value
// followed as a ref's is, so that a list or a dict changed in place, the same
// object, wakes the reader, where Vue, which sees the same object, would tell
// nobody. Given back when the scope it was made in ends.
function follower() {
    let wake = () => {};
    const bump = () => wake();
    const owner = [];
    const signal = Vue.customRef((read, trigger) => {
        wake = trigger;
        return { get: read, set() {} };
    });

    if (Vue.getCurrentScope()) Vue.onScopeDispose(() => unsubscribe(owner));
    return (value) => {
        if (value !== bump.held) track(value, bump, owner);
        signal.value;
        return value;
    };
}

// `computed(fn)`: Vue's computed of a Python function, what it hands back
// followed.
function computed(fn) {
    const inner = Vue.computed(() => call(fn));
    const follow = follower();

    return Vue.customRef(() => ({
        get: () => follow(inner.value),
        set(next) {
            inner.value = next;
        }
    }));
}

// What a view of `vue.py` reads a container through: told of a change of the
// container alone, nothing under it, as Svelthon follows a keyed row, so that
// a change of one row wakes its readers and not every reader of the whole.
function followAlone(value) {
    let wake = () => {};
    const bump = () => wake();

    trackAlone(value, bump, []);
    return Vue.customRef((read, trigger) => {
        wake = trigger;
        return { get: () => (read(), value), set() {} };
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
    _follow_alone: followAlone,
    shallow_ref: (value = NONE) => Vue.shallowRef(value),
    trigger_ref: (value) => Vue.triggerRef(value),
    computed,
    is_ref: (value) => Vue.isRef(value),
    unref: (value) => Vue.unref(value),
    watch(...args) {
        const [[from, then], keywords] = keywordsOf(args);

        return Vue.watch(source(from), (now, before) => run('watch()')(then, now, before ?? NONE), watchOptions(keywords, 'watch'));
    },
    watch_effect(...args) {
        const [[fn], keywords] = keywordsOf(args);

        return Vue.watchEffect(() => run('watch_effect()')(fn), watchOptions(keywords, 'watch_effect'));
    },
    on_before_mount: (fn) => Vue.onBeforeMount(() => run('on_before_mount()')(fn)),
    on_mounted: (fn) => Vue.onMounted(() => run('on_mounted()')(fn)),
    on_before_update: (fn) => Vue.onBeforeUpdate(() => run('on_before_update()')(fn)),
    on_updated: (fn) => Vue.onUpdated(() => run('on_updated()')(fn)),
    on_before_unmount: (fn) => Vue.onBeforeUnmount(() => run('on_before_unmount()')(fn)),
    on_unmounted: (fn) => Vue.onUnmounted(() => run('on_unmounted()')(fn)),
    next_tick: (fn = NONE) => (isPyCallable(fn) ? Vue.nextTick(() => run('next_tick()')(fn)) : Vue.nextTick()),
    provide: (key, value) => Vue.provide(key, value),
    inject: (key, fallback = NONE) => Vue.inject(key, fallback)
};

// Published under `_vue`, which `vue.py` imports and hands on beside what
// Python writes better itself, `reactive()`.
registerModule('_vue', api);

// The template's own: a ref read as its value, what `{{ }}` shows, a value
// as the page's attributes take it, Python's truth, and what `v-for` walks.
registerModule('_vuython', {
    unref: (value) => Vue.unref(value),
    text: (value) => (value === NONE || value === undefined || value === null ? '' : typeof value === 'string' ? value : pyStr(value)),
    plain: (value) => (value === NONE ? undefined : plainData(value)),
    truth: (value) => $B.$bool(value),
    each: (value) => (Array.isArray(value) ? value : _b_.list.$factory(value)),
    handle: (fn, event) => pyHandler(fn)(event),
    // What a `v-model` reads and writes, an expression of Python's: Vue
    // assigns its `.value`, `selected["r"] = value` run by `put`.
    lens: (get, put) => ({
        get value() {
            return call(get);
        },
        set value(next) {
            call(put, pyData(next));
        }
    })
});

const camel = (name) => name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

// A component's props as Python reads them, `props.filter_key`, of Vue's
// `filterKey`, which `:filter-key` sets: what the parent handed, the same
// object, which `is` and `id()` know again, each followed.
// Each made at its first read, a render's often, in the component's scope.
function snakeProps(props) {
    const followers = new Map();
    const scope = Vue.getCurrentScope();

    return new Proxy(props, {
        get(target, key) {
            if (typeof key !== 'string') return target[key];

            const name = camel(key);

            if (!followers.has(name)) followers.set(name, scope ? scope.run(follower) : follower());
            return followers.get(name)(target[name]);
        }
    });
}

// A module's own namespace, published under its Python name before its body
// runs, so that another module's `import` finds it.
export function moduleNamespace(name) {
    const namespace = { js: globalThis };

    registerModule(name, namespace);
    return namespace;
}

// The line of the `.vue` each line of a component's Python stands for, by the
// namespace a frame runs in: where an error is placed, a function of the
// template on its expression's line, wherever its Python was laid out.
const LINES = new WeakMap();
const placed = lent.place;

lent.place = (file, line, namespace) => LINES.get(namespace)?.[line - 1] ?? placed(file, line, namespace);
export const placeLines = (namespace, lines) => LINES.set(namespace, lines);

// What JavaScript imports of a module: crossed as Bryntime exports it.
export function exported(namespace, name) {
    return pyExport(namespace[name], `${name}() — ${namespace.__name__}`);
}

// A function of the template's, called as Vue renders.
const rendered = (fn) => (...args) => call(fn, ...args);

// A component's setup, as its `<script setup>` calls it: what it hands the
// template, each of its functions called from JavaScript, a handler cut to the
// arguments it takes, a ref as it is.
export const setupOf = (namespace) => (props, emit) => {
    const out = {};

    for (const [key, value] of pyEntries(call(namespace.__setup__, snakeProps(props), emit))) {
        out[key] = key.startsWith('_vy_h') ? pyHandler(value) : typeof value === 'function' && !Vue.isRef(value) ? rendered(value) : value;
    }
    return out;
};
