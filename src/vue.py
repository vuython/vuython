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
    """A container or an instance, its own reads made through the ref that
    follows it, so that what reads it reads again when it changes; its writes
    and its methods its own, the changes the ref is told of. Followed alone,
    nothing under it: a list or a dict read out of it is read through a view
    of its own, so that a change of one wakes the readers of that one. A ref a
    dict or an instance holds read as its value and written through, as Vue's
    reactive object does, not a list's item, as Vue's array. Its own names
    `__vy_…__`, as Vue's proxy keeps `__v_…`: an instance's are all its
    class's."""

    def __init__(self, target):
        object.__setattr__(self, "__vy_target__", target)
        object.__setattr__(self, "__vy_follows__", _follow_alone(target))
        # Made now, followed from its first read: a view writes nothing of its
        # own once a container holds it, where a read would change that one.
        object.__setattr__(self, "__vy_wholly__", _follow_whole(target))
        # So its methods that store, kept on the view of reactive(), which
        # follows the same container all along.
        if self.__vy_genre__ is _Reactive:
            for name in _STORES.get(_container(target), ()):
                object.__setattr__(self, name, _storing(name, getattr(target, name), self))
        # Followed by its own reads: what a ref, a computed or a prop holds of
        # it, and a deep watcher of Vue's, goes no further, as Vue's proxy.
        mark_raw(self)
        _viewed(self, target, self.__vy_genre__ is _Reactive)

    def __vy_read__(self):
        return self.__vy_follows__.value

    def __vy_whole__(self):
        """The container read all of, as a comparison or its repr reads it:
        followed down to what it holds, once something reads it so."""
        return self.__vy_wholly__.value

    def __vy_held__(self, value):
        return _view(_child(value, self))

    def __repr__(self):
        return repr(self.__vy_whole__())


class _Container:
    """What a view of a list, a dict or a set does as the container does; what
    a class of the author's derived from one adds, its methods, its properties
    and the attributes it holds, as a view of an instance does (`_attribute`,
    `_store`), as Vue's proxy of a class derived from Array is `this` to the
    class's own."""

    def __getattr__(self, name):
        target = self.__vy_target__
        if type(target) not in _CONTAINERS and _class_attribute(_container(target), name) is _ABSENT:
            return _attribute(self, self.__vy_read__(), name)
        found = getattr(target, name)
        return _writing(self, name, found) if name in _WRITES else _reading(self, name)

    def __getitem__(self, key):
        found = self.__vy_read__()[key]
        # A slice a list of its own, each item read through the view, as
        # Vue's slice() of a reactive array reads each.
        return [self.__vy_held__(one) for one in found] if _is_slice(key, self) else self.__vy_held__(found)

    def __setitem__(self, key, value):
        held = _put(self.__vy_target__, key, value)
        if held is None:
            return
        if is_readonly(held):
            _refused("Set", key)
        else:
            held.value = value

    def __delitem__(self, key):
        del self.__vy_target__[key]

    # No name of its own, as a list has none: the container's error.
    def __setattr__(self, name, value):
        _store(self, name, value)

    def __delattr__(self, name):
        _unstore(self, name)

    # A dict's keys as it holds them, as `keys()` hands them, a ref among them.
    def __iter__(self):
        if isinstance(self.__vy_target__, dict):
            return iter(self.__vy_read__())
        return iter([self.__vy_held__(one) for one in self.__vy_read__()])

    def __reversed__(self):
        if isinstance(self.__vy_target__, dict):
            return reversed(self.__vy_read__())
        return iter([self.__vy_held__(one) for one in reversed(self.__vy_read__())])

    def __len__(self):
        return len(self.__vy_read__())

    # What the view hands compared, a ref a dict holds by its value, as
    # `state["label"]` reads it; of a list or a set, then what it holds, by
    # what a view or a proxy stands for, as Vue's includes() and has() look.
    def __contains__(self, item):
        target = self.__vy_target__
        if isinstance(target, dict):
            return item in self.__vy_read__()
        if isinstance(target, set):
            held = self.__vy_read__()
            return item in held or to_raw(item) in held
        return item in _compared(self) or to_raw(item) in self.__vy_whole__()

    def __bool__(self):
        return bool(self.__vy_read__())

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


def _compared(value):
    """What a comparison reads of a view of a container: what it hands of each,
    a container of its own, a ref a dict holds by its value; the container,
    read all of, where it hands at no depth other than it holds, the same, and
    faster. Any other value as it is, a view of an instance too."""
    if not isinstance(value, _Container):
        return value
    return value.copy() if _hands_other(value) else value.__vy_whole__()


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


class _SetOperators:
    """The operators of a set, on what the view hands, the set's own answer,
    NotImplemented too: a new set; in place, of a set alone, through the
    view's own writes."""

    def __or__(self, other):
        return self.copy().__or__(_compared(other))

    def __ror__(self, other):
        return self.copy().__ror__(other)

    def __and__(self, other):
        return self.copy().__and__(_compared(other))

    def __rand__(self, other):
        return self.copy().__rand__(other)

    def __sub__(self, other):
        return self.copy().__sub__(_compared(other))

    def __rsub__(self, other):
        return self.copy().__rsub__(other)

    def __xor__(self, other):
        return self.copy().__xor__(_compared(other))

    def __rxor__(self, other):
        return self.copy().__rxor__(other)

    def _in_place(self, other, write):
        if not isinstance(_compared(other), (set, frozenset)):
            return NotImplemented
        getattr(self, write)(other)
        return self

    def __ior__(self, other):
        return self._in_place(other, "update")

    def __iand__(self, other):
        return self._in_place(other, "intersection_update")

    def __isub__(self, other):
        return self._in_place(other, "difference_update")

    def __ixor__(self, other):
        return self._in_place(other, "symmetric_difference_update")


# What a dict hands back for a key it holds not, told from any value it holds.
_ABSENT = object()


def _reading(view, name):
    """A method that reads a container, which reads the view at its call, as
    Vue's own methods of a reactive object do, wherever it was taken off it;
    what it hands back of what the container holds read through the view as an
    item is: `get`, and the copy, the values and the items, of a dict of its
    own, and what `count` and `index` compare, then, not found, by what a
    view or a proxy stands for, in what the list holds, as Vue's indexOf()
    looks. The default `get` is handed, for a key the dict holds not, as it
    is, as the dict hands it back."""
    held = view.__vy_held__
    read = view.__vy_read__

    def method(*args, **kwargs):
        if name == "count":
            return _compared(view).count(*args, **kwargs) or view.__vy_whole__().count(to_raw(args[0]))
        if name == "index":
            try:
                return _compared(view).index(*args, **kwargs)
            except ValueError as error:
                missing = error
            try:
                return view.__vy_whole__().index(to_raw(args[0]), *args[1:])
            except ValueError:
                raise missing from None
        if name in ("values", "items"):
            return getattr({key: held(one) for key, one in read().items()}, name)(*args, **kwargs)
        if name == "get" and len(args) == 2 and not kwargs:
            found = read().get(args[0], _ABSENT)
            return args[1] if found is _ABSENT else held(found)
        found = getattr(read(), name)(*args, **kwargs)
        if name == "get":
            return held(found)
        if name == "copy" and isinstance(found, set):
            return {held(one) for one in found}
        if name == "copy":
            return {key: held(one) for key, one in found.items()} if isinstance(found, dict) else [held(one) for one in found]
        return found

    if name in _FRESH:
        return lambda *args, **kwargs: getattr(view.copy(), name)(*args, **kwargs)
    return method


# The methods of a set that hand a new one: of what the view hands.
_FRESH = {"union", "intersection", "difference", "symmetric_difference"}


def _writing(view, name, found):
    """A method that changes a container, which reads nothing of the view; what
    it hands back of what the container held read through the view as an item
    is, as Vue's own hand back a reactive child: `setdefault`'s, `pop`'s and
    `popitem`'s; the default `pop` is handed, for a key the dict holds not, as
    it is. What `remove` compares, what the view hands of each, then, as
    `discard` and a set's `remove` look, what a view or a proxy stands for, as
    Vue's indexOf() and delete() look."""
    target = view.__vy_target__
    if name == "remove" and isinstance(target, list):

        def remove(value):
            # Read as a write reads, followed by nothing.
            try:
                at = ([view.__vy_held__(one) for one in target] if _hands_other(view) else target).index(value)
            except ValueError:
                try:
                    at = target.index(to_raw(value))
                except ValueError:
                    raise ValueError("list.remove(x): x not in list") from None
            del view[at]

        return remove
    if name in ("discard", "remove") and isinstance(target, set):

        def looked_up(value):
            raw = to_raw(value)
            return found(raw if value not in target and raw in target else value)

        return looked_up
    if name not in ("setdefault", "pop", "popitem"):
        return found
    held = view.__vy_held__

    def method(*args):
        if name == "pop" and len(args) == 2:
            one = found(args[0], _ABSENT)
            return args[1] if one is _ABSENT else held(one)
        one = found(*args)
        return (one[0], held(one[1])) if name == "popitem" else held(one)

    return method


# The methods that store what they are handed, of each container.
_STORES = {list: ("append", "insert", "extend"), dict: ("update", "setdefault"), set: ("add", "update")}


def _storing(name, found, view):
    """A method that stores what it is handed, through a view of reactive(),
    as Vue's reactive object stores it: a view of reactive() the container it
    follows, a shallow or a read-only one as it is; `update`'s, each written
    as the view writes a key, as Vue's Object.assign() writes each, through
    a ref the key holds; a set's each added as it comes, as CPython adds."""
    if isinstance(view.__vy_target__, set):
        if name == "add":

            def add(value):
                found(_raw(value))

            return add

        def update_set(*others):
            for other in others:
                for one in other:
                    view.__vy_target__.add(_raw(one))

        return update_set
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
        return view.__vy_held__(found(key, _raw(default)))

    return setdefault


class _Shallow(_Reactive):
    """shallow_reactive(): the container or the instance followed, what it
    holds as it is."""

    def __vy_held__(self, value):
        return value


class _ShallowContainer(_Container):
    def __setitem__(self, key, value):
        self.__vy_target__[key] = value


# The methods that change a list, a dict or a set, which read nothing of the
# view, as Vue's own read nothing, and which a readonly() view ignores, as
# Vue's readonly collections ignore theirs.
_WRITES = {
    "append",
    "extend",
    "insert",
    "remove",
    "pop",
    "popitem",
    "clear",
    "sort",
    "reverse",
    "update",
    "setdefault",
    "add",
    "discard",
    "difference_update",
    "intersection_update",
    "symmetric_difference_update",
}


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
        object.__setattr__(self, "__vy_inner__", inner)

    def __vy_through__(self, value):
        return _Reactive.__vy_held__(self, value) if self.__vy_inner__ is _Reactive else value

    def __vy_held__(self, value):
        return _readonly_view(self.__vy_through__(_unwrapped(value, self)))


class _ReadonlyContainer(_Container):
    # A write ignored with Vue's warning, made on a copy of the container: what
    # its method would hand back, read through the view, and what it would
    # raise, nothing of it written, as Vue's readonly array's pop() reads the
    # item it leaves; `setdefault` a read, as `get` reads. Warned of once tried,
    # as Vue warns of each write it was asked, an error after it or not.
    def __getattr__(self, name):
        if name not in _WRITES:
            return super().__getattr__(name)
        getattr(self.__vy_target__, name)
        if name == "remove" and isinstance(self.__vy_target__, list):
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
                return _writing(self, name, getattr(self.__vy_target__.copy(), name))(*args, **kwargs)
            finally:
                _refused(name.capitalize(), *args)

        return refused

    def __setitem__(self, key, value):
        try:
            self.__vy_target__.copy()[key] = value
        finally:
            _refused("Set", key)

    def __delitem__(self, key):
        try:
            del self.__vy_target__.copy()[key]
        finally:
            _refused("Delete", key)


class _ShallowReadonly(_Readonly):
    """shallow_readonly(): the container or the instance read-only, what it
    holds as the view it reads through hands it, or as it is."""

    def __vy_held__(self, value):
        return self.__vy_through__(value)


_CONTAINERS = (list, dict, set)


def _container(value):
    """The container a value is, list, dict or set; None for another."""
    if isinstance(value, list):
        return list
    if isinstance(value, dict):
        return dict
    return set if isinstance(value, set) else None


# Of the values a view reads most, by their class, whether a view follows one;
# of any other class, in a table that lets the class go, as a setup that
# defines one makes it anew at each mount.
_KNOWN = {list: True, dict: True, set: True, str: False, int: False, float: False, bool: False, tuple: False, type(None): False}
_FOLLOWED = window.WeakMap.new()


def _viewable(value):
    """What a view follows, as Vue's reactive() follows an object, an array
    and a Set: a list, a dict or a set of Python's, and an instance of a class
    of Python's own code, all of which Bryntime follows; not one whose class
    inherits a builtin's other than object, nor one that cannot be derived,
    as Vue leaves a Date and a frozen object as they are."""
    kind = type(value)
    known = _KNOWN.get(kind)
    if known is None:
        if not _FOLLOWED.has(kind):
            _FOLLOWED.set(kind, issubclass(kind, _CONTAINERS) or _derivable(kind))
        known = _FOLLOWED.get(kind)
    return known


def _derivable(kind):
    if issubclass(kind, (JSObject, _Reactive)) or any(one.__module__ == "builtins" and one is not object for one in kind.__mro__):
        return False
    try:
        _named(_Reactive, kind)
    except TypeError:
        return False
    return True


_FUNCTION = type(_viewable)


class _Slotted:
    __slots__ = ("one",)


# What an instance stores of its own, a slot and its `__dict__`, which a
# view reads and writes on the instance.
_STORED = (type(_Slotted.__dict__["one"]), type(object.__dict__["__class__"]))


def _class_attribute(kind, name):
    """What a class holds of a name, its own or its bases', as Python finds it."""
    for one in kind.__mro__:
        if name in one.__dict__:
            return one.__dict__[name]
    return _ABSENT


# How `object` reads, writes and deletes an attribute, which a class of the
# author's may do its own way.
_LOOKUP = object.__dict__["__getattribute__"]
_STORE = object.__dict__["__setattr__"]
_UNSTORE = object.__dict__["__delattr__"]


def _attributes(target):
    """An instance's attributes, as copy and pickle read its state: those of
    its `__dict__`, and each slot that holds one."""
    state = object.__getstate__(target)
    if type(state) is tuple:
        own, slots = state
        return [*(own or ()), *slots]
    return list(state or ())


def _attribute(view, target, name):
    """An attribute of an instance read through its view, as Python reads one
    (the descriptor how-to's `object.__getattribute__`), what it holds held:
    a property handed the view, a method bound to it, what the instance
    stores of its own, a slot or its `__dict__`, its own."""
    held = type(view).__vy_held__
    kind = type(target)
    found = _class_attribute(kind, name)
    described = type(found)
    get = _class_attribute(described, "__get__")
    if get is not _ABSENT and (_class_attribute(described, "__set__") is not _ABSENT or _class_attribute(described, "__delete__") is not _ABSENT):
        return held(view, get(found, target if described in _STORED else view, kind))
    # Read by its name, not as an item of its `__dict__`, which would make a
    # ref it holds the instance's own to Bryntime: a write of the ref a change
    # of the instance.
    own = getattr(target, "__dict__", None)
    if own is not None and name in own:
        return held(view, object.__getattribute__(target, name))
    if described is _FUNCTION:
        return get(found, view, kind)
    if get is not _ABSENT:
        return held(view, get(found, view, kind))
    if found is not _ABSENT:
        return held(view, found)
    # Its own error, and then `__getattr__`.
    return object.__getattribute__(target, name)


def _holds(target, name, hook, method):
    """Whether a write or a delete of an attribute would change the instance:
    its class's own `__setattr__` or `__delattr__` (`hook`), a descriptor
    that does it (`method`), a slot, a `__dict__`; not a list's, which raises."""
    kind = type(target)
    found = _class_attribute(kind, name)
    return _class_attribute(kind, hook[0]) is not hook[1] or _class_attribute(type(found), method) is not _ABSENT or getattr(target, "__dict__", None) is not None


def _store(view, name, value):
    """An attribute written through a view, as Vue's proxy writes one: through
    readonly(), refused with Vue's warning, or the error the instance would
    raise, writing nothing; by its class's own `__setattr__` on it; a
    property's setter handed the view; over a ref it holds, through the ref,
    as Vue's proxy reads `target[key]`; else on it, raw but through a shallow
    view."""
    target = view.__vy_target__
    genre = view.__vy_genre__
    if issubclass(genre, _Readonly):
        try:
            if not _holds(target, name, ("__setattr__", _STORE), "__set__"):
                setattr(target, name, value)
        finally:
            _refused("Set", name)
        return
    shallow = issubclass(genre, _Shallow)
    if _class_attribute(type(target), "__setattr__") is not _STORE:
        setattr(target, name, value if shallow else _raw(value))
        return
    found = _class_attribute(type(target), name)
    if _class_attribute(type(found), "__set__") is not _ABSENT and type(found) not in _STORED:
        found.__set__(view, value)
        return
    try:
        held = object.__getattribute__(target, name)
    except AttributeError:
        held = None
    if is_ref(held) and not is_ref(value) and not shallow:
        held.value = value
        return
    setattr(target, name, value if shallow else _raw(value))


def _unstore(view, name):
    """An attribute deleted through a view, as `_store` writes one."""
    target = view.__vy_target__
    if issubclass(view.__vy_genre__, _Readonly):
        try:
            if not _holds(target, name, ("__delattr__", _UNSTORE), "__delete__"):
                delattr(target, name)
        finally:
            _refused("Delete", name)
        return
    found = _class_attribute(type(target), name)
    if _class_attribute(type(target), "__delattr__") is _UNSTORE and _class_attribute(type(found), "__delete__") is not _ABSENT and type(found) not in _STORED:
        found.__delete__(view)
        return
    delattr(target, name)


class _InstanceView:
    """A view of an instance, as Vue's proxy of an object, an instance of its
    class too, as Vue's proxy keeps the object's prototype: `isinstance()`
    and `super()` take it. Each of its attributes read through the view,
    followed, as Python reads an attribute (the descriptor how-to's
    `object.__getattribute__`), what it holds handed as an item is, a ref read
    as its value; written through the view, over a ref through the ref. Its
    methods, its properties and its special methods handed the view as
    `self`, as Vue's proxy is `this` to an object's own, so that what they
    read is followed too; what the instance stores of its own, its slots and
    its `__dict__`, its own. A class's own `__getattribute__`, `__setattr__`
    or `__delattr__` its way on the instance, what it hands held; its
    `__getattr__` handed the view, as Python asks it when the rest finds
    nothing. Made with none of its class's code: neither its `__new__`, its
    `__init__`, nor its `__init_subclass__`."""

    def __new__(cls, *args):
        return object.__new__(cls)

    def __init__(self, target, *args):
        self.__vy_genre__.__init__(self, target, *args)

    def __init_subclass__(cls, **kwargs):
        pass

    def __getattribute__(self, name):
        if name.startswith("__vy_"):
            return object.__getattribute__(self, name)
        return _attribute(self, object.__getattribute__(self, "__vy_follows__").value, name)

    def __getattr__(self, name):
        target = self.__vy_target__
        fallback = _class_attribute(type(target), "__getattr__")
        if name.startswith("__vy_") or fallback is _ABSENT:
            return object.__getattribute__(target, name)
        return type(self).__vy_held__(self, fallback(self, name))

    def __setattr__(self, name, value):
        _store(self, name, value)

    def __delattr__(self, name):
        _unstore(self, name)


class _LookedUpView(_InstanceView):
    """A view of an instance whose class reads an attribute its own way, with
    a `__getattribute__` of its own: read so, on the instance, what it hands
    held, a method of the instance's handed the view; followed all of, as a
    comparison follows a container, since what that lookup reads of the
    instance, a property's list, no view can tell. `__vy_lookup__`, that
    `__getattribute__`, in a tuple, as a function a class is made with is the
    class's own to the engine, whose `super()` would start from it."""

    def __getattribute__(self, name):
        if name.startswith("__vy_"):
            return object.__getattribute__(self, name)
        made = type(self)
        target = object.__getattribute__(self, "__vy_wholly__").value
        found = made.__vy_lookup__[0](target, name)
        if getattr(found, "__self__", None) is target and isinstance(getattr(found, "__func__", None), _FUNCTION):
            return found.__func__.__get__(self, type(target))
        return made.__vy_held__(self, found)


# The class of each kind of view of each container, named as the container,
# as Vue's proxy of an array is an Array: what Python says of a view names
# it, `unsupported operand type(s) for &: 'list' and 'int'`, and the
# container's operators on what it hands. `__vy_genre__`, its kind. Of an
# instance, a class of its class's, of the same name, kept in a table that
# lets the class go.
_GENRES = (_Reactive, _Shallow, _Readonly, _ShallowReadonly)
_CONTAINED = {_Reactive: _Container, _Shallow: _ShallowContainer, _Readonly: _ReadonlyContainer, _ShallowReadonly: _ReadonlyContainer}
_NAMED = {
    (genre, container): type(container.__name__, (operators, _CONTAINED[genre], genre), {"__qualname__": container.__name__, "__module__": __name__, "__vy_genre__": genre})
    for genre in _GENRES
    for container, operators in ((list, _ListOperators), (dict, _DictOperators), (set, _SetOperators))
}


_INSTANCES = window.WeakMap.new()


def _named(genre, kind):
    for container in _CONTAINERS:
        if issubclass(kind, container):
            return _NAMED[genre, container]
    if not _INSTANCES.has(kind):
        _INSTANCES.set(kind, {})
    made = _INSTANCES.get(kind)
    if genre not in made:
        lookup = _class_attribute(kind, "__getattribute__")
        made[genre] = type(
            kind.__name__,
            (_InstanceView if lookup is _LOOKUP else _LookedUpView, kind, genre),
            {"__qualname__": kind.__qualname__, "__module__": kind.__module__, "__vy_genre__": genre, "__vy_lookup__": (lookup,)},
        )
    return made[genre]


def reactive(target):
    """Vue's reactive() of a list, a dict, a set or an instance of Python's:
    the value, followed, through the same view at each call; a view, and what
    mark_raw() marked, as it is, as Vue hands them back; Vue's own of anything
    else."""
    if isinstance(target, _Reactive) or _is_raw(target):
        return target
    return _view(target) if _viewable(target) else _reactive(target)


def shallow_reactive(target):
    """Vue's shallowReactive(): of a list, a dict, a set or an instance of
    Python's, the value followed alone, what it holds as it is; Vue's own of
    anything else."""
    if isinstance(target, _Reactive) or _is_raw(target):
        return target
    return _one(_Shallow, target) if _viewable(target) else _shallow_reactive(target)


def readonly(target):
    """Vue's readonly(): of a list, a dict, a set or an instance of Python's,
    or of a view of one, a view that reads as reactive() does and writes
    nothing; Vue's own of anything else."""
    if isinstance(target, _Reactive) and not isinstance(target, _Readonly):
        return _one(_Readonly, target.__vy_target__, target.__vy_genre__)
    if isinstance(target, _Readonly) or _is_raw(target):
        return target
    return _readonly_view(target) if _viewable(target) else _readonly(target)


def shallow_readonly(target):
    """Vue's shallowReadonly(): the container read-only, what it holds as the
    view it is made of hands it, or as it is."""
    if isinstance(target, _Reactive) and not isinstance(target, _Readonly):
        return _one(_ShallowReadonly, target.__vy_target__, target.__vy_genre__)
    if isinstance(target, _Readonly) or _is_raw(target):
        return target
    return _one(_ShallowReadonly, target, None) if _viewable(target) else _shallow_readonly(target)


def is_reactive(value):
    """Vue's isReactive(): a view of reactive(), and readonly() of one."""
    if isinstance(value, _Readonly):
        return value.__vy_inner__ is not None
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
        target = value.__vy_target__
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
    elif isinstance(value, _InstanceView):
        # Its attributes, each read through the view, a ref read as its
        # value, as Vue's traverse() reads an object's keys, at one level too.
        value.__vy_read__()
        held = [getattr(value, name) for name in _attributes(target)]
        if depth == 1:
            return
    elif depth == 1:
        # The view's own reads, a ref a dict holds read as its value, as
        # Vue's traverse() reads each key of a reactive object.
        if target is not value and isinstance(target, dict) and not isinstance(value, (_Shallow, _ShallowReadonly)):
            value.values()
        elif target is not value:
            value.__vy_read__()
        return
    elif isinstance(target, dict):
        held = value.values()
    else:
        held = value
    for one in held:
        if not isinstance(one, (str, int, float)):
            _walk(one, seen, depth - 1)


def to_raw(value):
    """Vue's toRaw(): the container or the instance a view follows."""
    return value.__vy_target__ if isinstance(value, _Reactive) else _to_raw(value)


def to_ref(value, *args):
    """Vue's toRef(); of a key of a view, or an attribute of a view of an
    instance, a ref that reads and writes it there, None for one the container
    or the instance has not yet, its default for None, as Vue's for undefined.
    A ref it holds read as its value and written through, by the view, or, of
    a shallow view or a list's item, by the ref itself."""
    if not isinstance(value, _Reactive) or not args:
        return _to_ref(value, *args)

    key, *default = args
    target = value.__vy_target__
    named = _container(target) is None
    shallow = isinstance(value, (_Shallow, _ShallowReadonly)) or not (named or isinstance(target, dict))

    def at(holder):
        return getattr(holder, key) if named else holder[key]

    def read():
        try:
            held = at(value)
        except (KeyError, IndexError, AttributeError):
            held = None
        if shallow:
            held = unref(held)
        return default[0] if held is None and default else held

    def write(new):
        try:
            nested = at(value) if shallow and is_ref(at(target)) else None
        except (KeyError, IndexError, AttributeError):
            nested = None
        if is_ref(nested):
            nested.value = new
        elif named:
            setattr(value, key, new)
        else:
            value[key] = new

    return custom_ref(lambda track, trigger: {"get": read, "set": write})


def to_refs(value):
    """Vue's toRefs(): of a view of a dict, a dict of a ref per key; of a view
    of an instance, a dict of a ref per attribute, as Vue's makes a plain
    object of an object's; of a list, a list of a ref per item; of a set,
    which has neither, an empty dict, as Vue's of a Set."""
    if not isinstance(value, _Reactive):
        return _to_refs(value)
    target = value.__vy_target__
    if isinstance(target, dict):
        return {key: to_ref(value, key) for key in target}
    if isinstance(target, list):
        return [to_ref(value, index) for index in range(len(target))]
    return {name: to_ref(value, name) for name in (_attributes(target) if _container(target) is None else ())}


# The views of a container, one of each kind, wherever it is read, as Vue keeps
# one proxy of each kind of an object.
_views = window.WeakMap.new()


def _one(genre, target, *args):
    if not _views.has(target):
        _views.set(target, {})
    kinds = _views.get(target)
    if (genre, args) not in kinds:
        kinds[genre, args] = _named(genre, type(target))(target, *args)
    return kinds[genre, args]


def _view(value):
    """A list, a dict, a set or an instance read out of a view, through a view
    of its own, the same at every read, as Vue hands the same proxy of a
    reactive object's child."""
    viewed = _KNOWN.get(type(value))
    if not (_viewable(value) if viewed is None else viewed) or _is_raw(value):
        return value
    return _one(_Reactive, value)


def _readonly_view(value):
    """What a readonly() view hands, read-only too: a view made readonly() as
    readonly() makes one, as Vue's readonly makes a reactive child of its own;
    a list, a dict, a set or an instance, of nothing reactive; an object of
    JavaScript's, through Vue's own."""
    if isinstance(value, _Reactive):
        return readonly(value)
    if not _viewable(value):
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
    return value.__vy_target__ if isinstance(value, _Reactive) else value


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
        value = value.__vy_whole__() if unref or _container(value.__vy_target__) is None else value.copy()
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
