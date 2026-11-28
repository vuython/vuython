from vue import reactive, ref, to_raw


def raising(*items):
    yield from items
    raise ValueError("midway")


def kept(write, made):
    """What a view's container holds after a write that an iterable raising
    midway stopped."""
    container = reactive(made())
    try:
        write(container)
    except ValueError:
        pass
    return repr(container)


def extended():
    def plus(rows):
        rows += raising(8)

    # The list itself extended once.
    rows = reactive([1])
    rows.extend(to_raw(rows))
    return [kept(lambda rows: rows.extend(raising(7)), lambda: [1]), kept(plus, lambda: [1]), repr(rows)]


def updated():
    def merged(state):
        state |= raising(("y", 8))

    out = [kept(lambda state: state.update(raising(("x", 7))), lambda: {"a": 1}), kept(merged, lambda: {"a": 1})]
    for args in (([("k", 1), "abc"],), ([1],), ({}, {})):
        try:
            reactive({}).update(*args)
        except (TypeError, ValueError) as error:
            out.append(f"{type(error).__name__}: {error}")
    # An object of JavaScript's, a ref of Vue's among them, as the dict reads it.
    held = ref(5)
    state = reactive({})
    state.update(held)
    return out + [sorted(state) == sorted(dict(held))]
