from vue import _KNOWN, _NAMED, computed, is_reactive, is_readonly, reactive, readonly, ref, shallow_reactive, shallow_readonly, to_ref, to_refs, watch

registered = []


class Entry:
    kind = "entry"

    def __init_subclass__(cls, **kwargs):
        registered.append(cls.__name__)

    def label(self):
        return self.name


class Album(Entry):
    def __init__(self, name):
        self.name = name

    def label(self):
        return super().label().upper()

    @property
    def shout(self):
        return self.name + "!"


class Slotted:
    __slots__ = ("rows",)

    def __init__(self):
        self.rows = ["pear"]


def derived():
    """A view of an instance an instance of its class, as Vue's proxy keeps
    the object's prototype: `super()` and `isinstance()` take it; its class
    attribute under its own, its slot, and nothing of its class's code run to
    make it."""
    album = Album("pear")
    view = reactive(album)
    view.name = "apple"
    album.kind = "own"
    slotted = reactive(Slotted())
    slotted.rows = ["plum"]
    return [view.label(), isinstance(view, Album), isinstance(view, Entry), view.__class__ is Album, view.shout, view.kind, repr(vars(view)), slotted.rows, registered]


class Named:
    def __init__(self):
        self._target = "pear"
        self._read = "plum"
        self._held = "fig"

    def label(self):
        return f"{self._target}/{self._read}/{self._held}"


def own_names():
    """What an instance holds under a name, read through its view whatever the
    name, as Vue's proxy keeps its own apart."""
    view = reactive(Named())
    view._target = "apple"
    return [view.label(), view._target]


class Shelf:
    def __init__(self):
        self.rows = ["pear", "plum"]

    def __getitem__(self, index):
        return self.rows[index]

    def __setitem__(self, index, value):
        self.rows[index] = value

    def __delitem__(self, index):
        del self.rows[index]


class Plain:
    pass


def shelved():
    """Written through readonly() by its own `__setitem__` and `__delitem__`,
    handed the view, as Vue's proxy is `this` to an object's own: each write
    of what it writes ignored with Vue's warning; an instance with none, the
    error CPython raises."""
    shelf = Shelf()
    view = readonly(shelf)
    view[0] = "apple"
    del view[1]
    out = [list(shelf.rows), view[0]]

    def put(view):
        view[0] = 1

    def drop(view):
        del view[0]

    for write in (put, drop):
        try:
            write(readonly(Plain()))
        except TypeError as error:
            out.append(str(error))
    written = Shelf()
    view = reactive(written)
    view[0] = "apple"
    del view[1]
    return out + [written.rows]


class Box:
    def __init__(self):
        self.label = ref("pear")


class Rows:
    __slots__ = ("rows",)

    def __init__(self):
        self.rows = ["pear"]


def depths():
    """A watcher of a view of an instance, as Vue's traverse() reads an
    object's keys: at one level too, a ref an attribute holds read as its
    value; deep, into what a slot holds."""
    counts = [0, 0, 0, 0]

    def counted(at):
        def callback(*args):
            counts[at] += 1

        return callback

    state = reactive(Box())
    stops = [watch(state, counted(at), deep=deep, flush="sync") for at, deep in enumerate((1, False, True))]
    state.label = "apple"
    rows = reactive(Rows())
    stops.append(watch(rows, counted(3), deep=True, flush="sync"))
    rows.rows.append("plum")
    for stop in stops:
        stop()
    return counts


class Form:
    def __init__(self):
        self.label = "pear"
        self.held = ref(1)


def lenses():
    """to_ref() and to_refs() of a view of an instance, as Vue's of an object:
    a ref per attribute, read and written through the view, a ref it holds
    through that ref; of a shallow view, a ref it holds written by itself."""
    state = reactive(Form())
    label = to_ref(state, "label")
    out = [label.value, to_ref(state, "missing", 3).value]
    label.value = "apple"
    refs = to_refs(state)
    refs["held"].value = 2
    out += [state.label, sorted(refs), refs["label"].value, state.held]
    shallow = shallow_reactive(Form())
    to_ref(shallow, "held").value = 5
    return out + [shallow.held.value, repr(to_refs(reactive({1})))]


def forgotten():
    """A class a setup makes at each mount, viewed of each kind, kept in none
    of the module's tables, which would keep it, and what it holds, for ever."""
    before = (len(_KNOWN), len(_NAMED))
    for token in range(5):

        class Card:
            def __init__(self):
                self.token = token

        for make in (reactive, readonly, shallow_reactive, shallow_readonly):
            make(Card()).token
    return [len(_KNOWN) - before[0], len(_NAMED) - before[1]]


dynamic_rows = ["pear"]


class Dynamic:
    def __getattr__(self, name):
        if name == "rows":
            return dynamic_rows
        raise AttributeError(name)


def fallback():
    """What a class's `__getattr__` hands, held as any attribute is: followed
    through a view of reactive(), read-only through readonly()."""
    view = reactive(Dynamic())
    size = computed(lambda: len(view.rows))
    out = [size.value, is_reactive(view.rows), is_readonly(readonly(Dynamic()).rows)]
    view.rows.append("plum")
    out.append(size.value)
    try:
        view.missing
    except AttributeError:
        out.append("AttributeError")
    return out


class Shouted:
    def __init__(self):
        self.text = "pear"

    def __getattribute__(self, name):
        value = super().__getattribute__(name)
        return value.upper() if name == "text" else value

    def label(self):
        return self.text


class Trimmed:
    def __init__(self):
        self._text = "pear"

    @property
    def text(self):
        return self._text

    @text.setter
    def text(self, value):
        self._text = value

    def __setattr__(self, name, value):
        object.__setattr__(self, name, value.strip() if isinstance(value, str) else value)


class Sized:
    def __init__(self):
        self.rows = ["pear"]

    @property
    def size(self):
        return len(self.rows)


class Delegating(Sized):
    def __getattribute__(self, name):
        return super().__getattribute__(name)


def looked_up():
    """A class's own lookup, which reads the instance where no view sees,
    followed all of: what a property reads changed wakes its reader."""
    view = reactive(Delegating())
    size = computed(lambda: view.size)
    out = [size.value]
    view.rows.append("plum")
    return out + [size.value]


class Basket(list):
    def put(self, item):
        self.append(item)

    @property
    def first(self):
        return self[0]


def derived_list():
    """What a class derived from a list adds, through a view as an instance's
    attribute: through readonly(), its method handed the view, whose write is
    refused, its property and its attribute read, a write of one refused;
    through reactive(), each followed."""
    raw = Basket(["pear"])
    raw.label = "fruit"
    view = readonly(raw)
    out = [view.label, view.first]
    view.put("apple")
    view.label = "renamed"
    out += [len(raw), raw.label]
    written = reactive(raw)
    size = computed(lambda: len(written))
    out.append(size.value)
    written.put("plum")
    written.label = "kept"
    return out + [size.value, raw.label]


def own_ways():
    """A class's own `__getattribute__` and `__setattr__`, its way, as the
    object reads and writes itself."""
    shouted = Shouted()
    view = reactive(shouted)
    view.text = "apple"
    trimmed = Trimmed()
    written = reactive(trimmed)
    written.text = "  plum  "
    return [shouted.text, view.text, view.label(), trimmed.text, written.text]
