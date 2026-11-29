from vue import reactive, readonly, shallow_reactive


def said():
    """What Python says of a view, as of the container it follows; its
    operators the container's, NotImplemented too."""
    rows = reactive([1])
    state = reactive({"a": 1})
    out = [type(rows).__name__, type(state).__name__, type(readonly(rows)).__name__, type(shallow_reactive({})).__name__]
    for call in (lambda: rows & 1, lambda: -rows, lambda: hash(state), lambda: rows(), lambda: state + state):
        try:
            call()
        except TypeError as error:
            out.append(str(error))
    out += [rows.__eq__(1) is NotImplemented, rows.__add__(1) is NotImplemented, state.__or__(1) is NotImplemented, rows.__lt__(1) is NotImplemented]
    return out + [[0] + rows == [0, 1], rows + reactive([2]) == [1, 2], {"b": 2} | state == {"b": 2, "a": 1}, rows == [1], 2 * rows == [1, 1]]
