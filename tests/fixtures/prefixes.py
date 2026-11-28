from vue import reactive, to_raw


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
    # The list itself extended once.
    rows = reactive([1])
    rows.extend(to_raw(rows))
    return [kept(lambda rows: rows.extend(raising(7)), lambda: [1]), repr(rows)]
