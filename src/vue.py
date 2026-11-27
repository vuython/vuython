"""Vue's composition API under its Python names, and reactive(): a list or a
dict that Vue follows as it follows its own reactive objects."""

# Brython's loop, which runs the coroutine an async callback hands back.
from browser import aio, window  # noqa: F401
from _vue import (
    _follow_alone,
    ref,
    shallow_ref,
    trigger_ref,
    custom_ref,
    computed,
    is_ref,
    unref,
    to_value,
    to_ref,
    watch,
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
    inspect,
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
    "inspect",
    "reactive",
]


class _Reactive:
    """A container, its own reads made through the ref that follows it, so that
    what reads it reads again when it changes; its writes and its methods its
    own, the changes the ref is told of. Followed alone, nothing under it: a
    list or a dict read out of it is read through a view of its own, so that
    a change of one wakes the readers of that one."""

    def __init__(self, target):
        object.__setattr__(self, "_target", target)
        object.__setattr__(self, "_follows", _follow_alone(target))

    def _read(self):
        return self._follows.value

    def __getattr__(self, name):
        return getattr(self._read(), name)

    def __getitem__(self, key):
        return _view(self._read()[key])

    def __setitem__(self, key, value):
        self._target[key] = value

    def __delitem__(self, key):
        del self._target[key]

    def __iter__(self):
        return iter([_view(one) for one in self._read()])

    def __len__(self):
        return len(self._read())

    def __contains__(self, item):
        return item in self._read()

    def __bool__(self):
        return bool(self._read())

    def __eq__(self, other):
        return self._read() == (other._target if isinstance(other, _Reactive) else other)

    def __repr__(self):
        return repr(self._read())


def reactive(target):
    """Vue's reactive() of a list or a dict: the container, followed."""
    return _Reactive(target)


# One view of a container, wherever it is read.
_views = window.WeakMap.new()


def _view(value):
    """A list or a dict read out of a view, through a view of its own, the same
    at every read, as Vue hands the same proxy of a reactive object's child."""
    if not isinstance(value, (list, dict)):
        return value
    if not _views.has(value):
        _views.set(value, _Reactive(value))
    return _views.get(value)


def _unview(value):
    """The container a view follows, what a prop's type is checked on."""
    return value._target if isinstance(value, _Reactive) else value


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
    items = list(items)
    return [(item, _Loop(items, n)) for n, item in enumerate(items)]
