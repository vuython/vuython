from vue import is_readonly, readonly


def raising():
    yield 7
    raise ValueError("midway")


def refused():
    """What a write through readonly() hands back and raises, as the
    container's own method would, nothing of it written."""
    rows = readonly([[1], 2])
    state = readonly({"child": [1], "n": 2})
    out = [
        is_readonly(rows.pop(0)),
        rows.pop(),
        is_readonly(state.pop("child")),
        state.pop("absent", "fallback"),
        state.setdefault("n", 0),
        state.setdefault("absent", "kept"),
        state.popitem()[0],
    ]
    for write in (lambda: readonly([]).pop(), lambda: rows.remove(9), lambda: state.pop("absent"), lambda: state.__delitem__("absent"), lambda: rows.__setitem__(9, 0), lambda: rows.extend(raising())):
        try:
            write()
            out.append("no error")
        except (IndexError, KeyError, ValueError) as error:
            out.append(type(error).__name__)
    return out + [repr(rows), repr(state)]
