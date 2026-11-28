from vue import ref, shallow_ref, computed, custom_ref, unref, watch, reactive, readonly, shallow_reactive, shallow_readonly, effect_scope, mark_raw
from _vue import _is_raw

refs = [
    ref(None),
    shallow_ref(None),
    computed(lambda: None),
    custom_ref(lambda track, trigger: {"get": lambda: None, "set": lambda value: None}),
]
calls = []
source = ref(0)
watch(source, lambda *_: calls.append("immediate"), immediate=None)
watch(source, lambda *_: calls.append("once"), once=None, flush="sync")


def read_by_python():
    """What Python reads of each ref of None, and of one JavaScript left
    undefined."""
    return [one.value is None for one in refs]


def unref_of(value):
    return unref(value) is None


def watched():
    source.value += 1
    source.value += 1
    return repr(calls)


def scopes():
    """Which of the scopes made in a parent its end stops: a flag as Python
    reads it."""
    parent = effect_scope()
    made = []

    def inside():
        for detached in ((), (None,), (False,), ([],), (True,)):
            made.append(effect_scope(*detached))

    parent.run(inside)
    parent.stop()
    return [one.active for one in made]


def nones():
    """None made reactive, as Vue makes undefined, and marked raw: None."""
    made = [maker(None) is None for maker in (reactive, readonly, shallow_reactive, shallow_readonly)]
    return made + [mark_raw(None) is None, _is_raw(None)]
