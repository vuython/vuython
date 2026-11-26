"""Vue's composition API under its Python names, and reactive(): a list or a
dict that Vue follows as it follows its own reactive objects."""

# Brython's loop, which runs the coroutine an async callback hands back.
from browser import aio, window  # noqa: F401
from _vue import (
    _follow_alone,
    ref,
    shallow_ref,
    trigger_ref,
    computed,
    is_ref,
    unref,
    watch,
    watch_effect,
    on_before_mount,
    on_mounted,
    on_before_update,
    on_updated,
    on_before_unmount,
    on_unmounted,
    next_tick,
    provide,
    inject,
)

__all__ = [
    "ref",
    "shallow_ref",
    "trigger_ref",
    "computed",
    "is_ref",
    "unref",
    "watch",
    "watch_effect",
    "on_before_mount",
    "on_mounted",
    "on_before_update",
    "on_updated",
    "on_before_unmount",
    "on_unmounted",
    "next_tick",
    "provide",
    "inject",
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
