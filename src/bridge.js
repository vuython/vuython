// What every compiled component imports, on Bryntime's engine: Vue's
// composition API under its Python names, published as the Python module
// `_vue`, which `vue.py` hands on, and the helpers the template's functions
// call, as `_vuython`.
import * as Vue from 'vue';
import { arityNow, declared, host as runtime, lent, registerModule, ownedByJavascript, pyArg, pyError, pyExport, pyHandler, pyStr, pyEntries, pyData, plainData, readAttr, scheduleAsync, track, trackOwns, mark, unsubscribe, viewOf, writeAttr, MARKS, NONE } from 'bryntime';
import { host as brylters, helpers } from 'brylters';

export { withNamespace, pyError, jsCall, pythonModule } from 'bryntime';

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

// A call of Python's that Vue hands more than it may take, the props beside
// what it checks or makes: as much as its signature declares, as Bryntime
// trims a callback (`declared`), what it hands back Python's. One whose
// signature Python does not give, a class or a builtin, `list` a default's
// factory, `str.isalpha` a validator, handed the `least` Vue always handed.
const given = (least, fn, ...args) => {
    const found = declared(fn);
    const arity = found === null ? least : arityNow(found.arity);

    return call(fn, ...args.slice(0, Number.isFinite(arity) || _b_.hasattr(fn, '__code__') ? arity : least));
};

// What Vue keeps raw: a component's instance, what it exposes, a value
// `mark_raw()` marked.
const skipped = (value) => value !== null && typeof value === 'object' && Boolean(value.__v_skip);

// What Vue writes into Python, Python's: an array a `v-model` of checkboxes
// makes, a list. What Vue keeps raw as it is, the same object at each write.
const python = (value) => (skipped(value) ? value : pyData(value));

// None and undefined, as the engine pairs them, at each door of the bridge:
// what Vue or JavaScript is handed of Python's, None as undefined, a prop's
// default taken, an attribute or a listener of no name left out, a flag
// read by Python's truth; what a Python function is handed, undefined as
// None, as what a function of the bridge hands back is, by the door
// Bryntime publishes it through (`registerModule`).
const vueValue = (value) => (value === NONE ? undefined : value);
const pyValue = (value) => (value === undefined ? NONE : value);

// The keywords a Python call handed, `watch(count, show, immediate=True)`,
// those a `**options` handed too.
function keywordsOf(args) {
    const last = args[args.length - 1];

    if (last === null || typeof last !== 'object' || !last[$B.KW]) return [args, {}];
    return [args.slice(0, -1), Object.assign({}, ...last[$B.KW].map((one) => ($B.is_dict(one) ? Object.fromEntries(pyEntries(one)) : one)))];
}

// `ref(value)`: Vue's ref of a Python value, which Bryntime follows, so that a
// change in place, `items.value.append(x)`, is a change of the ref, as Vue's
// own reactive arrays and objects are. What it is written held as JavaScript
// hands Python a value (`pyArg`): what crossed for a Python object that
// object again, an object of JavaScript's own as it is, as at its making.
// Its subscriptions are given back when the scope it was made in ends, the
// component's: a value that outlives the component, a store's, keeps none.
// A value `mark_raw()` marked followed only as the ref's, as Vue's own ref,
// what was held before let go. A ref handed back as it is, as Vue's `ref()`.
// An object of JavaScript's own read through Vue's proxy, as Vue's ref hands
// one.
function ref(value = NONE) {
    if (Vue.isRef(value)) return value;

    let held = value;
    let handed = vueValue(toReactive(held));
    let wake = () => {};
    const bump = () => wake();
    const owner = [];

    if (!skipped(held)) track(held, bump, owner);
    if (Vue.getCurrentScope()) Vue.onScopeDispose(() => unsubscribe(owner));
    return Vue.customRef((read, trigger) => {
        wake = trigger;
        return {
            get() {
                read();
                return handed;
            },
            // The same value again tells nobody, as Vue's own ref, which
            // compares the raw values first: an object of JavaScript's, or
            // the proxy the ref handed of it, is the one it holds.
            set(next) {
                if (Object.is(Vue.toRaw(next), held)) return;
                next = Vue.toRaw(pyArg(next));
                if (Object.is(next, held)) return;
                held = next;
                handed = vueValue(toReactive(held));
                track(skipped(held) ? NONE : held, bump, owner);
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
        if (value !== bump.held) track(skipped(value) ? NONE : value, bump, owner);
        signal.value;
        return value;
    };
}

// `computed(fn)`: Vue's computed of a Python function, what it hands back
// followed; `computed({"get": …, "set": …})`, Vue's writable one. Read-only
// without a setter, as Vue's own (`is_readonly`). The getter handed the value
// it gave before if it takes it, None the first time, as Vue hands it.
function computed(fn) {
    const made = $B.is_dict(fn) ? Object.fromEntries(pyEntries(fn)) : null;
    const getter = (get) => (previous) => vueValue(given(0, get, pyValue(previous)));
    const inner = made
        ? Vue.computed({ get: getter(made.get), set: (next) => call(made.set, pyArg(next)) })
        : Vue.computed(getter(fn));
    const follow = follower();
    const outer = Vue.customRef(() => ({
        get: () => follow(inner.value),
        set(next) {
            inner.value = next;
        }
    }));

    outer.__v_isReadonly = Vue.isReadonly(inner);
    return outer;
}

// A ref of Vue's that its readers read `value` through, told of what `start`
// tells, `start` called at the first read; ended by what it handed back at a
// change that finds no reader of Vue's following the ref any more (its `dep`),
// as Svelte ends it once the last reader is gone, each reader told first, a
// computed nobody reads now among them. A view's, which every component that
// reads it shares: one that unmounts wakes none of the others, a read of a
// handler's holds nothing for long, and a reader that writes what it reads,
// whose own change Vue tells it not, follows it still.
function followed(value, start) {
    let stop = null;
    let wake = () => {};
    const update = () => {
        wake();
        if (signal.dep.subs === undefined) {
            stop?.();
            stop = null;
        }
    };
    const signal = Vue.customRef((follow, trigger) => {
        wake = trigger;
        return {
            get() {
                follow();
                stop ??= start(update) ?? (() => {});
                return value;
            },
            set() {}
        };
    });

    return signal;
}

// What Bryntime asks of a host, Svelte's `createSubscriber` in Vue's
// reactivity (`host.subscriber`): calling what it hands back makes the reader
// follow what `start` tells. A class's name changed, `Box.label = …`, and
// Brylters' clock, `{{ from_now(day) }}`, wake their readers so.
function subscriber(start) {
    const signal = followed(undefined, start);

    return () => {
        signal.value;
    };
}

runtime.name = 'vuython';
runtime.subscriber = subscriber;
// A view of `vue.py`'s crosses to JavaScript as the container it follows, at
// each door Bryntime keeps: Bryntime's view of that container, under watch,
// what it holds too, so that JavaScript's reads follow it, as the view's own
// first read takes it.
runtime.crossesAs = (value) => {
    const target = VIEWS.get(value);

    if (target === undefined) return undefined;
    if (MARKS.get(target) === undefined) mark(target);
    return viewOf(target);
};

// What a view of `vue.py` reads a container through: told of a change of the
// container alone, nothing under it, as Svelthon follows a keyed row, so that
// a change of one row wakes its readers and not every reader of the whole:
// its own changes, as Svelthon's rows follow theirs (`trackOwns`).
const followAlone = (value) =>
    followed(value, (bump) => {
        const marker = MARKS.get(value) ?? mark(value, false);

        if (marker === undefined) return () => {};
        marker.held = value;

        const signed = trackOwns(new Set([marker]), bump);

        return () => trackOwns(new Set(), bump, signed);
    });

// And what a view reads all of, its repr or an `==`: told of a change anywhere
// under it, as Svelthon follows what reads everything (`track`).
const followWhole = (value) =>
    followed(value, (bump) => {
        const owner = [];

        track(value, bump, owner);
        return () => unsubscribe(owner);
    });

// Vue's options of a watcher, all of them, under their Python names:
// `watch(items, show, deep=True)`, a hook a Python function handed Vue's
// event if it takes it, as `on_render_tracked` is.
const WATCH_OPTIONS = { immediate: 'immediate', deep: 'deep', flush: 'flush', once: 'once', on_track: 'onTrack', on_trigger: 'onTrigger' };

function watchOptions(keywords) {
    const options = {};

    for (const [key, value] of Object.entries(keywords)) {
        options[WATCH_OPTIONS[key]] = key === 'immediate' || key === 'once' ? $B.$bool(value) : value === NONE ? undefined : key.startsWith('on_') ? pyHandler(value) : value;
    }
    return options;
}

// The views of reactive() a watcher watches, each with what reads it
// (`vue.py`'s `watch`): each change of what it read a change of the source, as
// Vue watches a reactive object, and the view handed to the callback.
const WATCHED = new WeakMap();

// A list of sources, as Vue tells one: an array that is neither a ref nor a
// reactive object of Vue's, a reactive array of its own one source.
const listed = (value) => Array.isArray(value) && !Vue.isRef(value) && !Vue.isReactive(value);

// A source Vue watches: a ref and a reactive object of Vue's as they are, a
// view by what reads it, a function of Python's called, a list of them each.
const source = (value) => {
    if (listed(value)) return value.map(source);
    if (Vue.isRef(value) || Vue.isReactive(value)) return value;

    const reads = WATCHED.get(value);
    let changes = 0;

    return reads === undefined ? () => call(value) : () => (call(reads), (changes += 1));
};

// An object of JavaScript's own, which Vue makes a proxy of, made one, as
// Vue's toReactive() makes it.
const ownObject = (value) => value !== null && typeof value === 'object' && ownedByJavascript(value);
const toReactive = (value) => (ownObject(value) ? Vue.reactive(value) : value);

// Vue's reactive() and its siblings of an object of JavaScript's own; of any
// other value, of Python's, None, a number or an instance, the value as it
// is, with Vue's own warning, as Vue leaves a value it cannot make one, where
// its proxy of an object of Python's was no value Python could read.
const madeByVue = (make, kind) => (value) => {
    if (ownObject(value)) return make(value);
    Vue.warn(`value cannot be made ${kind}: ${pyStr(value)}`);
    return value;
};

// Vue's traverse(), which `vue` does not hand on, as Vue 3.5 writes it: what
// a deep watcher reads of an object, down to `depth` levels.
const typeString = (value) => Object.prototype.toString.call(value);

function traverse(value, depth = Infinity, seen) {
    if (depth <= 0 || value === null || typeof value !== 'object' || value.__v_skip) return value;
    seen = seen || new Map();
    if ((seen.get(value) || 0) >= depth) return value;
    seen.set(value, depth);
    depth--;
    if (Vue.isRef(value)) {
        traverse(value.value, depth, seen);
    } else if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) traverse(value[i], depth, seen);
    } else if (typeString(value) === '[object Set]' || typeString(value) === '[object Map]') {
        value.forEach((one) => traverse(one, depth, seen));
    } else if (typeString(value) === '[object Object]') {
        for (const key in value) traverse(value[key], depth, seen);
        for (const key of Object.getOwnPropertySymbols(value)) if (Object.prototype.propertyIsEnumerable.call(value, key)) traverse(value[key], depth, seen);
    }
    return value;
}

// What a view reads a ref it holds of as its value: a dict and an instance,
// as Vue's reactive object, not a list nor a set, as Vue's array and Set.
const unwraps = (target) => !Array.isArray(target) && $B.get_class(target) !== _b_.set;

// The views `vue.py` makes, each with the container it follows; those of
// reactive() apart.
const VIEWS = new WeakMap();
const DEEP = new WeakSet();

// What a view of reactive() stores of a value written in it, as Vue's reactive
// object stores one: a view of reactive() and a reactive object of Vue's, the
// object it follows; a shallow or a read-only one as it is.
const raw = (value) => (DEEP.has(value) ? VIEWS.get(value) : Vue.isShallow(value) || Vue.isReadonly(value) ? value : Vue.toRaw(value));

// A hook of Vue's that runs a Python function, with nothing, as Vue runs it.
const hook = (register, name) => (fn) => register(() => run(`${name}()`)(fn));

// `inspect(count, items)`: what it is handed, each ref read as its value and
// each function called, logged as Python writes it, again at each change; in a
// development build only, as Vue's own warnings are.
function inspect(...values) {
    if (process.env.NODE_ENV === 'production') return;
    // Written as the watcher reads, so that it follows what the text reads, a
    // view's own reads too.
    Vue.watch(
        () => values.map((one) => _b_.repr(Vue.isRef(one) ? one.value : isPyCallable(one) ? call(one) : one)),
        (now) => console.log(...now),
        { immediate: true }
    );
}

// `custom_ref(factory)`: the factory handed `track` and `trigger`, and the
// dict of `get` and `set` it hands back called by Vue.
const customRef = (factory) =>
    Vue.customRef((track, trigger) => {
        const made = Object.fromEntries(pyEntries(call(factory, track, trigger)));

        return { get: () => vueValue(call(made.get)), set: (next) => call(made.set, pyArg(next)) };
    });

const api = {
    ref,
    _follow_alone: followAlone,
    _follow_whole: followWhole,
    shallow_ref: (value = NONE) => Vue.shallowRef(vueValue(value)),
    trigger_ref: (value) => Vue.triggerRef(value),
    custom_ref: customRef,
    computed,
    is_ref: (value) => Vue.isRef(value),
    unref: (value) => Vue.unref(value),
    to_value: (value) => (isPyCallable(value) && !Vue.isRef(value) ? call(value) : Vue.toValue(value)),
    // `to_ref(props, "title")`, a prop's ref; `to_ref(lambda: …)`, a getter's.
    to_ref: (value, ...rest) => Vue.toRef(isPyCallable(value) && !Vue.isRef(value) && !rest.length ? () => call(value) : value, ...rest),
    // A watcher's callback handed the value, the one before and Vue's cleanup,
    // as many of them as it takes; of a view watched, the view itself.
    watch(...args) {
        const [[from, then], keywords] = keywordsOf(args);
        const handed = (value, one) => (WATCHED.has(one) ? one : pyValue(value));
        const shown = (value) => (!listed(from) ? handed(value, from) : value.length ? from.map((one, at) => handed(value[at], one)) : value);

        return Vue.watch(source(from), (now, before, cleanup) => pyHandler(then)(shown(now), before === undefined ? NONE : shown(before), cleanup), watchOptions(keywords));
    },
    _watched: (view, reads) => {
        WATCHED.set(view, reads);
        return view;
    },
    // An effect handed Vue's cleanup, if it takes it.
    watch_effect(...args) {
        const [[fn], keywords] = keywordsOf(args);

        return Vue.watchEffect(pyHandler(fn), watchOptions(keywords));
    },
    watch_post_effect: (fn) => Vue.watchPostEffect(pyHandler(fn)),
    watch_sync_effect: (fn) => Vue.watchSyncEffect(pyHandler(fn)),
    on_watcher_cleanup: hook(Vue.onWatcherCleanup, 'on_watcher_cleanup'),
    effect_scope: (detached = false) => Vue.effectScope($B.$bool(detached)),
    get_current_scope: () => Vue.getCurrentScope(),
    on_scope_dispose: hook(Vue.onScopeDispose, 'on_scope_dispose'),
    on_before_mount: hook(Vue.onBeforeMount, 'on_before_mount'),
    on_mounted: hook(Vue.onMounted, 'on_mounted'),
    on_before_update: hook(Vue.onBeforeUpdate, 'on_before_update'),
    on_updated: hook(Vue.onUpdated, 'on_updated'),
    on_before_unmount: hook(Vue.onBeforeUnmount, 'on_before_unmount'),
    on_unmounted: hook(Vue.onUnmounted, 'on_unmounted'),
    on_activated: hook(Vue.onActivated, 'on_activated'),
    on_deactivated: hook(Vue.onDeactivated, 'on_deactivated'),
    on_server_prefetch: hook(Vue.onServerPrefetch, 'on_server_prefetch'),
    // What these hand their function, as much of it as it takes: the error,
    // the instance and where, its False stopping the error there; the event
    // of a render.
    on_error_captured: (fn) => Vue.onErrorCaptured(pyHandler(fn)),
    on_render_tracked: (fn) => Vue.onRenderTracked(pyHandler(fn)),
    on_render_triggered: (fn) => Vue.onRenderTriggered(pyHandler(fn)),
    next_tick: (fn = NONE) => (isPyCallable(fn) ? Vue.nextTick(() => run('next_tick()')(fn)) : Vue.nextTick()),
    provide: (key, value) => Vue.provide(key, vueValue(value)),
    // `inject(key, default_value, treat_default_as_factory)`: Vue's, its
    // parameters under their Python names, the default a Python function Vue
    // calls when the third says so; with none, none handed, which Vue warns of
    // when nothing provides the key.
    inject(key, fallback, factory = false) {
        if (fallback === undefined) return Vue.inject(key);
        return $B.$bool(factory) && isPyCallable(fallback) ? Vue.inject(key, () => call(fallback), true) : Vue.inject(key, fallback);
    },
    has_injection_context: () => Vue.hasInjectionContext(),
    use_id: () => Vue.useId(),
    use_template_ref: (key) => Vue.useTemplateRef(key),
    use_attrs: () => Vue.useAttrs(),
    use_slots: () => Vue.useSlots(),
    // `use_model(props, "title", get=…, set=…)`: Vue's, the prop under its
    // Python name, its options as keywords.
    use_model(...args) {
        const [[props, name = 'model_value'], keywords] = keywordsOf(args);
        // `get=None`, undefined to Vue: its own, as of an option left out.
        const options = Object.entries(keywords).filter(([, fn]) => fn !== NONE);

        return Vue.useModel(props, camel(name), Object.fromEntries(options.map(([key, fn]) => [key, (value) => vueValue(call(fn, pyValue(value)))])));
    },
    // None no object Vue marks, undefined to it.
    mark_raw: (value) => (value !== null && value !== NONE && typeof value === 'object' ? Vue.markRaw(value) : value),
    // Vue's own, for what is not a list or a dict of Python's, which `vue.py`
    // views itself.
    _is_raw: skipped,
    _reactive: madeByVue(Vue.reactive, 'reactive'),
    _readonly: madeByVue(Vue.readonly, 'readonly'),
    _shallow_reactive: madeByVue(Vue.shallowReactive, 'reactive'),
    _shallow_readonly: madeByVue(Vue.shallowReadonly, 'readonly'),
    _is_reactive: (value) => Vue.isReactive(value),
    _is_readonly: (value) => Vue.isReadonly(value),
    _is_proxy: (value) => Vue.isProxy(value),
    _to_raw: (value) => Vue.toRaw(value),
    _to_refs: (value) => Vue.toRefs(value),
    _viewed(view, target, deep) {
        VIEWS.set(view, target);
        if (deep) DEEP.add(view);
    },
    _raw: raw,
    // A child a view reads, as Vue's proxy hands one: of a ref a dict or an
    // instance holds, what it holds, as Vue's reactive object reads one, a
    // list's or a set's as it is, as Vue's array and Set; an object of
    // JavaScript's own made reactive, or read-only; any other as it is.
    _child(value, view) {
        if (Vue.isRef(value)) return unwraps(VIEWS.get(view)) ? value.value : value;
        return toReactive(value);
    },
    _unwrapped: (value, view) => (Vue.isRef(value) && unwraps(VIEWS.get(view)) ? value.value : value),
    _readonly_child: (value) => (ownObject(value) && !Vue.isRef(value) ? Vue.readonly(value) : value),
    // What a deep watcher reads of an object of JavaScript's own a view
    // holds, by Vue's own walk, down to the levels left.
    _traverse(value, depth) {
        if (ownObject(value)) traverse(value, Number(depth));
    },
    // A slice of a list a view follows; a dict's key of that class is a key.
    // Whether a view hands, at any depth, other than it holds.
    _hands_other: (view) => holding(VIEWS.get(view), handedOther),
    _is_slice: (value, view) => $B.get_class(value) === _b_.slice && Array.isArray(VIEWS.get(view)),
    // A value written into a container, as a view of reactive() stores it;
    // over a ref a dict holds, if it is no ref, not written, the ref handed
    // back to be written through, as Vue's reactive object writes it. None
    // once written.
    _put(target, key, value) {
        if (typeof key === 'object' && Array.isArray(target) && $B.get_class(key) === _b_.slice) {
            // `rows[:] = [child]`, each item stored as `append` stores it,
            // as Vue's splice() stores each.
            value = _b_.list.$factory(value);
            for (let i = 0; i < value.length; i++) value[i] = raw(value[i]);
        } else {
            value = raw(value);
        }
        if ($B.is_dict(target) && !Vue.isRef(value) && _b_.dict.$contains(target, key)) {
            const held = _b_.dict.$getitem(target, key);

            if (Vue.isRef(held)) return held;
        }
        $B.$setitem(target, key, value);
        return NONE;
    },
    // Vue's warning of a write it ignores, in a development build, as its own.
    _warn(message) {
        if (process.env.NODE_ENV !== 'production') console.warn(`[Vue warn] ${message}`);
    },
    inspect
};

// The Python signature of each function of `_vue` the author calls: its
// parameters in order, `=` after one a call may leave out, those after `*`
// keywords only, `*name` the rest. Its arguments placed by the engine's own
// parser of a builtin's (`$B.args`): one missing, one too many or a keyword
// it has not, Python's TypeError at the call, where JavaScript took
// undefined and failed later, `on_mounted()` at the mount. What the call
// leaves out handed as left out, its keywords only as keywords.
const SIGNATURES = {
    ref: 'value=',
    shallow_ref: 'value=',
    trigger_ref: 'ref',
    custom_ref: 'factory',
    computed: 'getter',
    is_ref: 'value',
    unref: 'ref',
    to_value: 'source',
    to_ref: 'source, key=, default_value=',
    watch: 'source, callback, *, immediate=, deep=, flush=, once=, on_track=, on_trigger=',
    watch_effect: 'effect, *, flush=, on_track=, on_trigger=',
    watch_post_effect: 'effect',
    watch_sync_effect: 'effect',
    on_watcher_cleanup: 'cleanup',
    effect_scope: 'detached=',
    get_current_scope: '',
    on_scope_dispose: 'fn',
    on_before_mount: 'hook',
    on_mounted: 'hook',
    on_before_update: 'hook',
    on_updated: 'hook',
    on_before_unmount: 'hook',
    on_unmounted: 'hook',
    on_activated: 'hook',
    on_deactivated: 'hook',
    on_server_prefetch: 'hook',
    on_error_captured: 'hook',
    on_render_tracked: 'hook',
    on_render_triggered: 'hook',
    next_tick: 'fn=',
    provide: 'key, value',
    inject: 'key, default_value=, treat_default_as_factory=',
    has_injection_context: '',
    use_id: '',
    use_template_ref: 'key',
    use_attrs: '',
    use_slots: '',
    use_model: 'props, name=, *, get=, set=',
    mark_raw: 'value',
    inspect: '*values'
};
const ABSENT = {};

function pythonCall(name, fn) {
    if (!(name in SIGNATURES)) throw new Error(`vuython — _vue.${name} has no signature`);

    const params = SIGNATURES[name] ? SIGNATURES[name].split(', ') : [];
    const star = params.find((one) => /^\*\w/.test(one))?.slice(1) ?? null;
    const split = params.findIndex((one) => one.startsWith('*'));
    const named = params.filter((one) => !one.startsWith('*')).map((one) => one.replace('=', ''));
    const positional = split < 0 ? named.length : split;
    const defaults = Object.fromEntries(params.filter((one) => one.endsWith('=')).map((one) => [one.slice(0, -1), ABSENT]));
    const least = named.slice(0, positional).filter((one) => !(one in defaults)).length;

    return (...args) => {
        // A call that needs no parsing, the one the bridge's own code makes.
        const last = args[args.length - 1];

        if (!star && args.length >= least && args.length <= positional && !(last !== null && typeof last === 'object' && last[$B.KW])) return fn(...args);

        const got = $B.args(name, positional, Object.fromEntries(named.map((one) => [one, null])), args, defaults, star, null);
        const handed = named.slice(0, positional).map((one) => got[one]);
        const keywords = named.slice(positional).filter((one) => got[one] !== ABSENT);

        while (handed.at(-1) === ABSENT) handed.pop();
        return fn(
            ...handed.map((one) => (one === ABSENT ? undefined : one)),
            ...(star ? got[star] : []),
            ...(keywords.length ? [{ [$B.KW]: [Object.fromEntries(keywords.map((one) => [one, got[one]]))] }] : [])
        );
    };
}

// Published under `_vue`, which `vue.py` imports and hands on beside what
// Python writes better itself, `reactive()`; its own helpers as they are.
registerModule('_vue', Object.fromEntries(Object.entries(api).map(([name, fn]) => [name, name.startsWith('_') ? fn : pythonCall(name, fn)])));

// What the page is handed of an object of Python's read through `vue.py`'s
// views first, `shown`, and what `{{ }}` shows of a container, each ref it
// holds read too, `displayed`: `vue.py`'s `_shown`, handed over as it loads.
let shown = (value) => value;
let displayed = (value) => value;

// Whether a value holds what `found` finds, at any depth of its lists, tuples,
// dicts and views of `vue.py`'s, each looked at once.
function holding(value, found, seen = new Set()) {
    if (found(value)) return true;
    if (VIEWS.has(value)) return holding(VIEWS.get(value), found, seen);
    if (typeof value !== 'object' || value === null || seen.has(value)) return false;
    seen.add(value);
    if (Array.isArray(value)) return value.some((one) => holding(one, found, seen));
    return $B.is_dict(value) && pyEntries(value).some(([, one]) => holding(one, found, seen));
}

// What a view hands as other than it holds: a ref, an object of JavaScript's.
const handedOther = (value) => Vue.isRef(value) || (ownObject(value) && !VIEWS.has(value));

// What `{{ }}` shows of a value: Python's text, nothing for None; of a ref,
// what it holds, as Vue shows one, within a list, a tuple, a dict or a view
// too.
const text = (value) =>
    value === NONE || value === undefined || value === null
        ? ''
        : typeof value === 'string'
          ? value
          : Vue.isRef(value)
            ? text(value.value)
            : pyStr(typeof value === 'object' && holding(value, Vue.isRef) ? displayed(value) : value);

// Brylters' filters, `{{ slugify(title) }}`, starting from the text the
// template shows of a value, as every filter of a template does.
brylters.str = text;
registerModule('_brylters', helpers);

// What a loop walks, a list; of an iterator, which hands its items once, the
// same list at each read, as Bryntime's view of one is: the loop's `{% else %}`
// and the next render find what the first read walked.
const walked = new WeakMap();

function each(value) {
    if (Array.isArray(value)) return value;
    if (!_b_.hasattr(value, '__next__')) return _b_.list.$factory(value);
    if (!walked.has(value)) walked.set(value, _b_.list.$factory(value));
    return walked.get(value);
}

// A value as the page's attributes take it: a string, a number, a boolean as
// it is, with nothing of Python's to read.
const plain = (value) => (value === NONE ? undefined : plainData(typeof value === 'object' ? shown(value) : value));

// A prop of Vue's that is a listener, `onDone`, as Vue tells one, and what it
// is handed of Python's: a handler, or a list of them, each called with the
// arguments it takes; None as undefined.
const isOn = (key) => /^on[^a-z]/.test(key);
const listener = (fn) => (fn === NONE ? undefined : Array.isArray(fn) ? fn.map((one) => pyHandler(one)) : pyHandler(fn));

// A component's prop as Vue reads it of its name, whether the template writes
// the name, spreads it or evaluates it: its class and style as the page takes
// them, its key and its ref as Vue takes them of an element, a listener as one
// of `v-on`, any other as Python holds it, None as undefined.
const bound = (key, value) => (isOn(key) ? listener(value) : ['class', 'style', 'key', 'ref'].includes(key) ? plain(value) : vueValue(value));

// What Vue spreads of a mapping, `v-bind="attrs"`, `v-on="listeners"`: its
// entries as Python's `dict()` reads them, a view's through its own reads,
// each made what `each` makes of it, into an object of its own. Anything else,
// what `**` takes for no mapping, handed to Vue as it is, None as undefined,
// which Vue's own rule passes over or warns of.
const spreading = (table, each) => {
    if ($B.is_dict(table) || VIEWS.has(table) || (table !== NONE && typeof table === 'object' && _b_.hasattr(table, 'keys'))) {
        return Object.fromEntries(pyEntries($B.is_dict(table) ? table : _b_.dict.$factory(table)).map(([key, value]) => [key, each(key, value)]));
    }
    return table === NONE ? undefined : table;
};

// The template's own: a ref read as its value, what `{{ }}` shows, a value
// as the page's attributes take it, Python's truth, what a loop walks, and
// the dot that finds a key as well as an attribute.
registerModule('_vuython', {
    unref: (value) => Vue.unref(value),
    text,
    read_attr: readAttr,
    write_attr: writeAttr,
    plain,
    shows(fn) {
        shown = (value) => call(fn, value);
        displayed = (value) => call(fn, value, true);
    },
    truth: (value) => $B.$bool(value),
    each,
    given,
    handle: (fn, event) => pyHandler(fn)(event),
    // `v-bind="attrs"` on a component, each prop as its name says, in an
    // object of its own at each render, which Vue compares with the one
    // before, as it copies a reactive object it spreads.
    spread: (table) => spreading(table, bound),
    // `:[attribute]="colors"` on a component, the prop of the name Python
    // evaluates; none of a name of None, as Vue binds none of null.
    named: (name, value) => (name === NONE ? {} : { [name]: bound(name, value) }),
    // `v-on="listeners"`, a dict of events: Vue's object of their handlers,
    // a list of them, `{"click": [choose, label]}`, each called.
    listeners: (table) => spreading(table, (key, fn) => listener(fn)),
    // A component's prop that is a listener, `:on-done="choose"`.
    listener,
    // A model's `get` and `set`, `define_model("label", get=lambda value: …)`,
    // made in the setup they read, handed to its model.
    through(...args) {
        const [[model], keywords] = keywordsOf(args);

        THROUGH.set(model, keywords);
        return model;
    },
    // What a `v-model` reads and writes, an expression of Python's: Vue
    // assigns its `.value`, `selected["r"] = value` run by `put`.
    lens: (get, put) => ({
        get value() {
            return vueValue(call(get));
        },
        set value(next) {
            call(put, python(next));
        }
    })
});

const camel = (name) => name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

// A component's props as Python reads them, `props.filter_key`, of Vue's
// `filterKey`, which `:filter-key` sets: what the parent handed, the same
// object, which `is` and `id()` know again, each followed.
// Each made at its first read, a render's often, in the component's scope;
// once it ended, an unmount's hook's, read as it is, followed by nothing.
function snakeProps(props) {
    const followers = new Map();
    const scope = Vue.getCurrentScope();

    return new Proxy(props, {
        get(target, key) {
            if (typeof key !== 'string') return target[key];

            const name = camel(key);

            if (scope?.active === false) return target[name];
            if (!followers.has(name)) followers.set(name, scope ? scope.run(follower) : follower());
            return followers.get(name)(target[name]);
        },
        // `"filter_key" in props`, of Vue's `filterKey`, as it is read.
        has: (target, key) => (typeof key === 'string' ? camel(key) : key) in target
    });
}

// A module's own namespace, which Bryntime publishes under its Python name as
// its body starts (`pythonModule`), so that another module's `import` finds it.
export const moduleNamespace = () => ({ js: globalThis });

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

// The props Vue hands a prop's default and its validator, as Python reads
// them, `props["first_name"]` of Vue's `firstName`: read once, followed by
// nothing.
const givenProps = (props) =>
    new Proxy(props, {
        get: (target, key) => target[typeof key === 'string' ? camel(key) : key],
        has: (target, key) => (typeof key === 'string' ? camel(key) : key) in target
    });

// A prop's default, Python's, made for each instance as Vue makes one: a
// function handed for a prop that is not one, Vue's factory, called with the
// other props, `lambda props: props["name"].upper()`, if it takes them.
export const propDefault = (fn, props) => {
    const value = call(fn);

    return vueValue(isPyCallable(value) ? given(0, value, givenProps(props)) : value);
};

// A function prop's default, the function itself, as Vue takes it.
export const propValue = (fn) => call(fn);

// A prop's type and validator, checked by Python, as Vue checks them in a
// development build: the validator handed the other props too, `lambda value,
// props: …`.
export const propCheck = (fn, value, props) => $B.$bool(call(fn, value, givenProps(props)));

// What a model's `get` and `set` make of the value Vue reads and writes: the
// functions the setup of its instance handed it (`through`), which read the
// setup's names, as Vue's own `defineModel` keeps them in the setup; None,
// none.
const THROUGH = new WeakMap();

export const modelThrough = (model, name, value) => {
    const fn = THROUGH.get(model)[name];

    return fn === undefined || fn === NONE ? value : call(fn, value);
};

// A directive of the script's, `v_focus`: a function, Vue's shorthand, or a
// dict of its hooks under their Python names, each handed what Vue hands it,
// as much as it takes.
const directiveOf = (value) =>
    isPyCallable(value) ? pyHandler(value) : $B.is_dict(value) ? Object.fromEntries(pyEntries(value).map(([key, one]) => [camel(key), pyHandler(one)])) : value;

// What `define_expose` hands a parent: its functions callable from JavaScript,
// its refs as they are, which Vue reads as their values.
const exposedOf = (value) => Object.fromEntries(pyEntries(value).map(([key, one]) => [key, isPyCallable(one) && !Vue.isRef(one) ? pyExport(one, `${key}() — define_expose`) : vueValue(one)]));

// A function of the template's, called as Vue renders, what it hands back
// handed Vue, None as undefined.
const rendered = (fn) => (...args) => vueValue(call(fn, ...args));

// A component's setup, as its `<script setup>` calls it: what it hands the
// template, each of its functions called from JavaScript, a handler cut to the
// arguments it takes, a ref as it is; its directives and what it exposes, as
// Vue takes them. Its `emit`, the arguments it hands a listener None as
// undefined.
export const setupOf = (namespace) => (props, emit, models = []) => {
    const out = {};
    const emitted = (event, ...args) => emit(event, ...args.map(vueValue));

    for (const [key, value] of pyEntries(call(namespace.__setup__, snakeProps(props), emitted, models))) {
        out[key] = key.startsWith('_vy_h')
            ? pyHandler(value)
            : key.startsWith('_vy_d_')
              ? directiveOf(value)
              : key === '_vy_exposed'
                ? exposedOf(value)
                : typeof value === 'function' && !Vue.isRef(value)
                  ? rendered(value)
                  : value;
    }
    return out;
};
