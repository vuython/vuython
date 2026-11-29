"""Vue's composition API under its Python names, and reactive(): a list or a
dict that Vue follows as it follows its own reactive objects."""

# Brython's loop, which runs the coroutine an async callback hands back.
from browser import aio, window  # noqa: F401
from javascript import JSObject
from _vuython import each as _each, shows as _shows
from _vue import (
    _follow_alone,
    _follow_whole,
    ref,
    shallow_ref,
    trigger_ref,
    custom_ref,
    computed,
    is_ref,
    unref,
    to_value,
    to_ref as _to_ref,
    watch as _watch,
    watch_effect,
    watch_post_effect,
    watch_sync_effect,
    on_watcher_cleanup,
    effect_scope,
    get_current_scope,
    on_scope_dispose,
    on_before_mount,
    on_mounted,
    on_before_update,
    on_updated,
    on_before_unmount,
    on_unmounted,
    on_activated,
    on_deactivated,
    on_server_prefetch,
    on_error_captured,
    on_render_tracked,
    on_render_triggered,
    next_tick,
    provide,
    inject,
    has_injection_context,
    use_id,
    use_template_ref,
    use_attrs,
    use_slots,
    use_model,
    mark_raw,
    inspect,
    _is_raw,
    _reactive,
    _readonly,
    _shallow_reactive,
    _shallow_readonly,
    _is_reactive,
    _is_readonly,
    _is_proxy,
    _to_raw,
    _to_refs,
    _warn,
    _watched,
    _put,
    _viewed,
    _raw,
    _is_slice,
    _child,
    _unwrapped,
    _readonly_child,
    _traverse,
    _hands_other,
)

__all__ = [
    "ref",
    "shallow_ref",
    "trigger_ref",
    "custom_ref",
    "computed",
    "is_ref",
    "unref",
    "to_value",
    "to_ref",
    "watch",
    "watch_effect",
    "watch_post_effect",
    "watch_sync_effect",
    "on_watcher_cleanup",
    "effect_scope",
    "get_current_scope",
    "on_scope_dispose",
    "on_before_mount",
    "on_mounted",
    "on_before_update",
    "on_updated",
    "on_before_unmount",
    "on_unmounted",
    "on_activated",
    "on_deactivated",
    "on_server_prefetch",
    "on_error_captured",
    "on_render_tracked",
    "on_render_triggered",
    "next_tick",
    "provide",
    "inject",
    "has_injection_context",
    "use_id",
    "use_template_ref",
    "use_attrs",
    "use_slots",
    "use_model",
    "mark_raw",
    "inspect",
    "reactive",
    "readonly",
    "shallow_reactive",
    "shallow_readonly",
    "is_reactive",
    "is_readonly",
    "is_proxy",
    "to_raw",
    "to_refs",
]


class _Reactive:
    """A container, its own reads made through the ref that follows it, so that
    what reads it reads again when it changes; its writes and its methods its
    own, the changes the ref is told of. Followed alone, nothing under it: a
    list or a dict read out of it is read through a view of its own, so that
    a change of one wakes the readers of that one. A ref a dict holds read as
    its value and written through, as Vue's reactive object does, not a
    list's item, as Vue's array."""

    def __init__(self, target):
        object.__setattr__(self, "_target", target)
        object.__setattr__(self, "_follows", _follow_alone(target))
        # Made now, followed from its first read: a view writes nothing of its
        # own once a container holds it, where a read would change that one.
        object.__setattr__(self, "_wholly", _follow_whole(target))
        # So its methods that store, kept on the view of reactive(), which
        # follows the same container all along.
        if self._genre is _Reactive:
            for name in _STORES:
                found = getattr(target, name, None)
                if found is not None:
                    object.__setattr__(self, name, _storing(name, found, self))
        # Followed by its own reads: what a ref, a computed or a prop holds of
        # it, and a deep watcher of Vue's, goes no further, as Vue's proxy.
        mark_raw(self)
        _viewed(self, target, self._genre is _Reactive)

    def _read(self):
        return self._follows.value

    def _whole(self):
        """The container read all of, as a comparison or its repr reads it:
        followed down to what it holds, once something reads it so."""
        return self._wholly.value

    def _held(self, value):
        return _view(_child(value, self))

    def __getattr__(self, name):
        found = getattr(self._target, name)
        return _writing(self, name, found) if name in _WRITES else _reading(self, name)

    def __getitem__(self, key):
        found = self._read()[key]
        # A slice a list of its own, each item read through the view, as
        # Vue's slice() of a reactive array reads each.
        return [self._held(one) for one in found] if _is_slice(key, self) else self._held(found)

    def __setitem__(self, key, value):
        held = _put(self._target, key, value)
        if held is None:
            return
        if is_readonly(held):
            _refused("Set", key)
        else:
            held.value = value

    def __delitem__(self, key):
        del self._target[key]

    # No name of its own, as the container has none: the container's error.
    def __setattr__(self, name, value):
        setattr(self._target, name, value)

    def __delattr__(self, name):
        delattr(self._target, name)

    # A dict's keys as it holds them, as `keys()` hands them, a ref among them.
    def __iter__(self):
        if isinstance(self._target, dict):
            return iter(self._read())
        return iter([self._held(one) for one in self._read()])

    def __reversed__(self):
        if isinstance(self._target, dict):
            return reversed(self._read())
        return iter([self._held(one) for one in reversed(self._read())])

    def __len__(self):
        return len(self._read())

    # What the view hands compared, a ref a dict holds by its value, as
    # `state["label"]` reads it.
    def __contains__(self, item):
        return item in (_compared(self) if isinstance(self._target, list) else self._read())

    def __bool__(self):
        return bool(self._read())

    # By the container's own comparison, its answer NotImplemented too.
    def __eq__(self, other):
        return _compared(self).__eq__(_compared(other))

    def __lt__(self, other):
        return _compared(self).__lt__(_compared(other))

    def __le__(self, other):
        return _compared(self).__le__(_compared(other))

    def __gt__(self, other):
        return _compared(self).__gt__(_compared(other))

    def __ge__(self, other):
        return _compared(self).__ge__(_compared(other))

    def __repr__(self):
        return repr(self._whole())


def _compared(value):
    """What a comparison reads of a view: what it hands of each, a container of
    its own, a ref a dict holds by its value; the container, read all of,
    where it hands at no depth other than it holds, the same, and faster. Any
    other value as it is."""
    if not isinstance(value, _Reactive):
        return value
    return value.copy() if _hands_other(value) else value._whole()


class _ListOperators:
    """The operators of a list, on what the view hands, the list's own answer,
    NotImplemented too: a new list; in place, through the view's own writes.
    And a list's own on the left of a view."""

    def __add__(self, other):
        return self.copy().__add__(_compared(other))

    def __radd__(self, other):
        return other.__add__(self.copy()) if isinstance(other, list) else NotImplemented

    def __iadd__(self, other):
        self.extend(other)
        return self

    def __mul__(self, other):
        return self.copy().__mul__(other)

    def __rmul__(self, other):
        return self.copy().__rmul__(other)

    def __imul__(self, other):
        self[:] = self.copy() * other
        return self


class _DictOperators:
    """The operators of a dict, on what the view hands, the dict's own answer,
    NotImplemented too: a new dict; in place, through the view's own writes."""

    def __or__(self, other):
        return self.copy().__or__(_compared(other))

    def __ror__(self, other):
        return self.copy().__ror__(other)

    def __ior__(self, other):
        self.update(other)
        return self


# The methods of a container that compare what it holds, on what the view
# hands of each.
_WHOLE = {"count", "index"}

# What a dict hands back for a key it holds not, told from any value it holds.
_ABSENT = object()


def _reading(view, name):
    """A method that reads a container, which reads the view at its call, as
    Vue's own methods of a reactive object do, wherever it was taken off it;
    what it hands back of what the container holds read through the view as an
    item is: `get`, and the copy, the values and the items, of a dict of its
    own, and what `count` and `index` compare. The default `get` is handed,
    for a key the dict holds not, as it is, as the dict hands it back."""
    held = view._held
    read = view._read

    def method(*args, **kwargs):
        if name in _WHOLE:
            return getattr(_compared(view), name)(*args, **kwargs)
        if name in ("values", "items"):
            return getattr({key: held(one) for key, one in read().items()}, name)(*args, **kwargs)
        if name == "get" and len(args) == 2 and not kwargs:
            found = read().get(args[0], _ABSENT)
            return args[1] if found is _ABSENT else held(found)
        found = getattr(read(), name)(*args, **kwargs)
        if name == "get":
            return held(found)
        if name == "copy":
            return {key: held(one) for key, one in found.items()} if isinstance(found, dict) else [held(one) for one in found]
        return found

    return method


def _writing(view, name, found):
    """A method that changes a container, which reads nothing of the view; what
    it hands back of what the container held read through the view as an item
    is, as Vue's own hand back a reactive child: `setdefault`'s, `pop`'s and
    `popitem`'s; the default `pop` is handed, for a key the dict holds not, as
    it is. What `remove` compares, what the view hands of each."""
    if name == "remove" and isinstance(view._target, list):

        def remove(value):
            # Read as a write reads, followed by nothing.
            target = view._target
            try:
                at = ([view._held(one) for one in target] if _hands_other(view) else target).index(value)
            except ValueError:
                raise ValueError("list.remove(x): x not in list") from None
            del view[at]

        return remove
    if name not in ("setdefault", "pop", "popitem"):
        return found
    held = view._held

    def method(*args):
        if name == "pop" and len(args) == 2:
            one = found(args[0], _ABSENT)
            return args[1] if one is _ABSENT else held(one)
        one = found(*args)
        return (one[0], held(one[1])) if name == "popitem" else held(one)

    return method


# The methods that store what they are handed.
_STORES = {"append", "insert", "extend", "update", "setdefault"}


def _storing(name, found, view):
    """A method that stores what it is handed, through a view of reactive(),
    as Vue's reactive object stores it: a view of reactive() the container it
    follows, a shallow or a read-only one as it is; `update`'s, each written
    as the view writes a key, as Vue's Object.assign() writes each, through
    a ref the key holds."""
    if name == "append":

        def append(value):
            found(_raw(value))

        return append
    if name == "insert":

        def insert(index, value):
            found(index, _raw(value))

        return insert
    if name == "extend":

        # As CPython extends a list: a list, the list itself among them, or a
        # tuple at once, any other item by item, what came before an error
        # kept.
        def extend(values):
            if type(values) in (list, tuple):
                found([_raw(one) for one in values])
                return
            for one in values:
                found([_raw(one)])

        return extend
    if name == "update":

        # As CPython updates a dict: a mapping by its keys(), pairs as they
        # come, then the keywords, what came before an error kept; an object
        # of JavaScript's by its own names, as the engine reads one.
        def update(*args, **kwargs):
            if len(args) > 1:
                raise TypeError(f"update expected at most 1 argument, got {len(args)}")
            if args and isinstance(args[0], JSObject):
                args = (dict(args[0]),)
            if args and hasattr(args[0], "keys"):
                for key in args[0].keys():
                    view[key] = args[0][key]
            elif args:
                for at, pair in enumerate(args[0]):
                    try:
                        pair = list(pair)
                    except TypeError:
                        raise TypeError("object is not iterable") from None
                    if len(pair) != 2:
                        raise ValueError(f"dictionary update sequence element #{at} has length {len(pair)}; 2 is required")
                    view[pair[0]] = pair[1]
            for key, one in kwargs.items():
                view[key] = one

        return update

    def setdefault(key, default=None):
        return view._held(found(key, _raw(default)))

    return setdefault


class _Shallow(_Reactive):
    """shallow_reactive(): the container followed, what it holds as it is."""

    def _held(self, value):
        return value

    def __setitem__(self, key, value):
        self._target[key] = value


# The methods that change a list or a dict, which read nothing of the view, as
# Vue's own read nothing, and which a readonly() view ignores, as Vue's
# readonly collections ignore theirs.
_WRITES = {"append", "extend", "insert", "remove", "pop", "popitem", "clear", "sort", "reverse", "update", "setdefault"}


def _refused(operation, *args):
    """A write through readonly(), ignored with Vue's own warning."""
    on = f'on key "{args[0]}" ' if args else ""
    _warn(f"{operation} operation {on}failed: target is readonly.")


class _Readonly(_Reactive):
    """readonly(): read as reactive() reads, what it holds read-only too, and
    written, ignored with Vue's warning, as Vue's readonly(). Of a view,
    `inner` its kind, read through it, as Vue's readonly of a proxy reads
    through that proxy: of reactive(), a reactive child made read-only; of
    shallow_reactive(), the child as it is made read-only."""

    def __init__(self, target, inner=None):
        super().__init__(target)
        object.__setattr__(self, "_inner", inner)

    def _through(self, value):
        return _Reactive._held(self, value) if self._inner is _Reactive else value

    def _held(self, value):
        return _readonly_view(self._through(_unwrapped(value, self)))

    # A write ignored with Vue's warning, made on a copy of the container: what
    # its method would hand back, read through the view, and what it would
    # raise, nothing of it written, as Vue's readonly array's pop() reads the
    # item it leaves; `setdefault` a read, as `get` reads. Warned of once tried,
    # as Vue warns of each write it was asked, an error after it or not.
    def __getattr__(self, name):
        if name not in _WRITES:
            return super().__getattr__(name)
        getattr(self._target, name)
        if name == "remove":
            return _writing(self, name, None)
        if name == "setdefault":

            def setdefault(key, default=None):
                try:
                    return self.get(key, default)
                finally:
                    _refused("Setdefault", key)

            return setdefault

        def refused(*args, **kwargs):
            try:
                return _writing(self, name, getattr(self._target.copy(), name))(*args, **kwargs)
            finally:
                _refused(name.capitalize(), *args)

        return refused

    def __setitem__(self, key, value):
        try:
            self._target.copy()[key] = value
        finally:
            _refused("Set", key)

    def __delitem__(self, key):
        try:
            del self._target.copy()[key]
        finally:
            _refused("Delete", key)


class _ShallowReadonly(_Readonly):
    """shallow_readonly(): the container read-only, what it holds as the view
    it reads through hands it, or as it is."""

    def _held(self, value):
        return self._through(value)


_CONTAINERS = (list, dict)

# The class of each kind of view of each container, named as the container,
# as Vue's proxy of an array is an Array: what Python says of a view names
# it, `unsupported operand type(s) for &: 'list' and 'int'`, and the
# container's operators on what it hands. `_genre`, its kind.
_NAMED = {
    (genre, container): type(container.__name__, (operators, genre), {"__qualname__": container.__name__, "__module__": __name__, "_genre": genre})
    for genre in (_Reactive, _Shallow, _Readonly, _ShallowReadonly)
    for container, operators in ((list, _ListOperators), (dict, _DictOperators))
}


def reactive(target):
    """Vue's reactive() of a list or a dict: the container, followed, through
    the same view at each call; a view, and what mark_raw() marked, as it is, as
    Vue hands them back; Vue's own of anything else."""
    if isinstance(target, _Reactive) or _is_raw(target):
        return target
    return _view(target) if isinstance(target, _CONTAINERS) else _reactive(target)


def shallow_reactive(target):
    """Vue's shallowReactive(): of a list or a dict of Python's, the container
    followed alone, what it holds as it is; Vue's own of anything else."""
    if isinstance(target, _Reactive) or _is_raw(target):
        return target
    return _one(_Shallow, target) if isinstance(target, _CONTAINERS) else _shallow_reactive(target)


def readonly(target):
    """Vue's readonly(): of a list or a dict of Python's, or of a view of one, a
    view that reads as reactive() does and writes nothing; Vue's own of
    anything else."""
    if isinstance(target, _Reactive) and not isinstance(target, _Readonly):
        return _one(_Readonly, target._target, target._genre)
    if isinstance(target, _Readonly) or _is_raw(target):
        return target
    return _readonly_view(target) if isinstance(target, _CONTAINERS) else _readonly(target)


def shallow_readonly(target):
    """Vue's shallowReadonly(): the container read-only, what it holds as the
    view it is made of hands it, or as it is."""
    if isinstance(target, _Reactive) and not isinstance(target, _Readonly):
        return _one(_ShallowReadonly, target._target, target._genre)
    if isinstance(target, _Readonly) or _is_raw(target):
        return target
    return _one(_ShallowReadonly, target, None) if isinstance(target, _CONTAINERS) else _shallow_readonly(target)


def is_reactive(value):
    """Vue's isReactive(): a view of reactive(), and readonly() of one."""
    if isinstance(value, _Readonly):
        return value._inner is not None
    return isinstance(value, _Reactive) or _is_reactive(value)


def is_readonly(value):
    """Vue's isReadonly(): a view of readonly()."""
    return isinstance(value, _Readonly) or _is_readonly(value)


def is_proxy(value):
    """Vue's isProxy(): a view, of reactive() or readonly(), and a proxy of
    Vue's own, not a ref, read-only as a computed is."""
    return isinstance(value, _Reactive) or _is_proxy(value)


def watch(source, callback, **options):
    """Vue's watch(); of a view of reactive(), as Vue watches a reactive object:
    each change inside it, down to the levels deep=2 says, or, deep=0,
    deep=False or shallow with no deep given, one level, the container and the
    refs it reads as their values, the view itself handed to the callback."""
    return _watch(_sourced(source, options.get("deep")), callback, **options)


def _sourced(source, deep, listed=False):
    """A source as Vue reads it; of a list, each one level further, as Vue walks
    the list of what they hand: deep=1 reads none of them."""
    if isinstance(source, (list, tuple)):
        return [_sourced(one, deep, True) for one in source]
    depth = deep - listed if type(deep) is int else float("inf")
    if not isinstance(source, _Reactive):
        return _walked(source, depth) if deep and (is_ref(source) or callable(source)) else source
    if deep is False or deep == 0 or (deep is None and isinstance(source, (_Shallow, _ShallowReadonly))):
        depth = 1
    return _watched(source, lambda: _walk(source, {}, depth))


def _walked(source, depth):
    """A getter or a ref watched deep: what it hands walked, as Vue walks what
    a getter hands."""

    def read():
        value = source.value if is_ref(source) else source()
        _walk(value, {}, depth)
        return value

    return read


# The containers a deep watcher walks into, as Vue's traverse() walks arrays,
# sets, maps and plain objects.
_WALKED = (list, tuple, set, frozenset, dict)


def _walk(value, seen, depth):
    """What a deep watcher reads of what it watches, down to `depth` levels, as
    Vue's traverse() reads: a view, through its own reads, and what it holds; a
    ref's value; what a container holds, unless mark_raw() marked it; an
    object of JavaScript's own, by Vue's traverse() itself. Each again when a
    path leaves it more levels than the one before: a view by itself, as Vue
    keeps a proxy apart from another of the same object."""
    if depth <= 0:
        return
    if isinstance(value, _Reactive):
        target = value._target
    elif isinstance(value, _WALKED) and not _is_raw(value):
        target = value
    elif is_ref(value):
        target = None
    else:
        _traverse(value, depth)
        return
    if seen.get(id(value), 0) >= depth:
        return
    seen[id(value)] = depth
    if target is None:
        held = (value.value,)
    elif depth == 1:
        # The view's own reads, a ref a dict holds read as its value, as
        # Vue's traverse() reads each key of a reactive object.
        if target is not value and isinstance(target, dict) and not isinstance(value, (_Shallow, _ShallowReadonly)):
            value.values()
        elif target is not value:
            value._read()
        return
    else:
        held = value.values() if isinstance(target, dict) else value
    for one in held:
        if not isinstance(one, (str, int, float)):
            _walk(one, seen, depth - 1)


def to_raw(value):
    """Vue's toRaw(): the container a view follows."""
    return value._target if isinstance(value, _Reactive) else _to_raw(value)


def to_ref(value, *args):
    """Vue's toRef(); of a key of a view, a ref that reads and writes it there,
    None for a key the container has not yet, its default for None, as Vue's
    for undefined. A ref the key holds read as its value and written through,
    by the view, or, of a shallow view or a list's item, by the ref itself."""
    if not isinstance(value, _Reactive) or not args:
        return _to_ref(value, *args)

    key, *default = args
    shallow = isinstance(value, (_Shallow, _ShallowReadonly)) or not isinstance(value._target, dict)

    def read():
        try:
            held = value[key]
        except (KeyError, IndexError):
            held = None
        if shallow:
            held = unref(held)
        return default[0] if held is None and default else held

    def write(new):
        try:
            nested = value[key] if shallow and is_ref(value._target[key]) else None
        except (KeyError, IndexError):
            nested = None
        if is_ref(nested):
            nested.value = new
        else:
            value[key] = new

    return custom_ref(lambda track, trigger: {"get": read, "set": write})


def to_refs(value):
    """Vue's toRefs(): of a view of a dict, a dict of a ref per key; of a list,
    a list of a ref per item."""
    if not isinstance(value, _Reactive):
        return _to_refs(value)
    if isinstance(value._target, dict):
        return {key: to_ref(value, key) for key in value._target}
    return [to_ref(value, index) for index in range(len(value._target))]


# The views of a container, one of each kind, wherever it is read, as Vue keeps
# one proxy of each kind of an object.
_views = window.WeakMap.new()


def _one(kind, target, *args):
    if not _views.has(target):
        _views.set(target, {})
    kinds = _views.get(target)
    if (kind, args) not in kinds:
        kinds[kind, args] = _NAMED[kind, dict if isinstance(target, dict) else list](target, *args)
    return kinds[kind, args]


def _view(value):
    """A list or a dict read out of a view, through a view of its own, the same
    at every read, as Vue hands the same proxy of a reactive object's child."""
    if not isinstance(value, _CONTAINERS) or _is_raw(value):
        return value
    return _one(_Reactive, value)


def _readonly_view(value):
    """What a readonly() view hands, read-only too: a view made readonly() as
    readonly() makes one, as Vue's readonly makes a reactive child of its own;
    a list or a dict, of nothing reactive; an object of JavaScript's, through
    Vue's own."""
    if isinstance(value, _Reactive):
        return readonly(value)
    if not isinstance(value, _CONTAINERS):
        return _readonly_child(value)
    if _is_raw(value):
        return value
    return _one(_Readonly, value, None)


def _write(target, value):
    """What a handler writes in a name of the setup's that may hold a ref:
    through the ref, which the name still holds, as Vue writes a name it
    cannot tell; any other, the value, which the name holds after."""
    if is_ref(target):
        target.value = value
        return target
    return value


def _unview(value):
    """The container a view follows, what a prop's type is checked on."""
    return value._target if isinstance(value, _Reactive) else value


def _shown(value, unref=False, made=None):
    """What the page is handed of a value, an attribute's, a class's or a
    style's: a view read through, what it holds as it hands it, as Vue reads
    through a reactive object it shows; within a list, a tuple or a dict, each
    so, once, a container that holds itself too. And, `unref`, what `{{ }}`
    shows of one: a ref, what it holds, as Vue shows each ref a value holds; a
    view, the container it follows, read all of, as its repr reads it."""
    if unref and is_ref(value):
        return _shown(value.value, unref, made)
    held = value
    if isinstance(value, _Reactive):
        value = value._whole() if unref else value.copy()
    kind = type(value)
    if kind is not list and kind is not tuple and kind is not dict:
        return value
    if made is None:
        made = {}
    elif id(held) in made:
        return made[id(held)]
    out = {} if kind is dict else []
    made[id(held)] = made[id(value)] = out
    if kind is dict:
        for key, one in value.items():
            out[key] = _shown(one, unref, made)
        return out
    for one in value:
        out.append(_shown(one, unref, made))
    if kind is tuple:
        out = made[id(held)] = made[id(value)] = tuple(out)
    return out


_shows(_shown)


class _Loop:
    """Jinja's `loop` in a `{% for %}`: where the loop stands in what it walks."""

    def __init__(self, items, index0):
        self._items = items
        self.index0 = index0

    @property
    def index(self):
        return self.index0 + 1

    @property
    def revindex(self):
        return len(self._items) - self.index0

    @property
    def revindex0(self):
        return len(self._items) - self.index0 - 1

    @property
    def first(self):
        return self.index0 == 0

    @property
    def last(self):
        return self.index0 == len(self._items) - 1

    @property
    def length(self):
        return len(self._items)

    @property
    def previtem(self):
        return self._items[self.index0 - 1] if self.index0 > 0 else None

    @property
    def nextitem(self):
        return self._items[self.index0 + 1] if self.index0 + 1 < len(self._items) else None

    def cycle(self, *values):
        if not values:
            raise TypeError("loop.cycle() takes the values it cycles through")
        return values[self.index0 % len(values)]

    @property
    def depth(self):
        raise NotImplementedError(
            "loop.depth counts the levels of a recursive loop, which a template has not: "
            "a component that renders itself takes its depth as a prop"
        )

    depth0 = depth

    def changed(self, *values):
        raise NotImplementedError(
            "loop.changed() remembers its call before, which a template rendered again does not: "
            "compare with loop.previtem, or group the items in the script, with computed()"
        )


def _loops(items):
    """Each item a `{% for %}` walks beside its loop, for a body that reads it."""
    items = _each(items)
    return [(item, _Loop(items, n)) for n, item in enumerate(items)]
