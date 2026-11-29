from vue import ref, shallow_ref, computed, custom_ref, unref, watch, reactive, readonly, shallow_reactive, shallow_readonly, effect_scope, mark_raw
from vue import inject, is_ref, on_mounted, on_scope_dispose, use_model
from _brylters import to_json
from _vue import _is_raw, _is_reactive, _to_raw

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


state = reactive({"label": "pear", "rows": [1]})
written = computed(lambda: js.JSON.stringify(state))


def crossings():
    """A view handed to JavaScript, as the container it follows; and what a
    computed writes of it, again once it changed."""
    before = written.value
    state["label"] = "apple"
    return [to_json(state), js.JSON.stringify(state), ",".join(js.Object.keys(state)), before, written.value]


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


class Box:
    pass


def stored():
    """An object of JavaScript's written into a ref, a writable computed and a
    custom ref from Python: kept as it is, as at a ref's making, as Vue's ref
    keeps one, the ref handing Vue's proxy of it."""
    one = js.JSON.parse('{"k": 5}')
    held = ref(None)
    held.value = one
    made = ref(one)
    seen = []
    through = computed({"get": lambda: None, "set": lambda value: seen.append(value)})
    through.value = one
    custom = custom_ref(lambda track, trigger: {"get": lambda: None, "set": lambda value: seen.append(value)})
    custom.value = one
    return [_to_raw(held.value) is one, _is_reactive(held.value), _to_raw(made.value) is one, seen[0] is one, seen[1] is one]


def kept():
    """A value of Python's that is not a list or a dict, made reactive: as it
    is, as Vue leaves a value it cannot make one."""
    values = [1.5, (1, 2), {1, 2}, Box()]
    return [maker(one) is one for maker in (reactive, readonly, shallow_reactive, shallow_readonly) for one in values]


def called():
    """What a function of Vue's answers a call Python would refuse, at the
    call, and one of a keyword for a positional argument."""
    out = []
    for call in (
        lambda: on_mounted(),
        lambda: on_scope_dispose(),
        lambda: is_ref(1, 2),
        lambda: watch(source, print, deeep=True),
        lambda: inject(),
        lambda: use_model({}, "label", gets=print),
        lambda: ref(value=3).value,
    ):
        try:
            out.append(call())
        except TypeError as error:
            out.append(f"TypeError: {error}")
    return out
