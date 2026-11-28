from vue import reactive, ref, to_raw, is_ref

_View = type(reactive([]))


def plain(value):
    if isinstance(value, _View):
        return plain(to_raw(value))
    if is_ref(value):
        return plain(value.value)
    if type(value) in (list, tuple):
        return type(value)(plain(one) for one in value)
    if type(value) is dict:
        return {key: plain(one) for key, one in value.items()}
    if type(value).__name__ in ("dict_keys", "dict_values", "dict_items"):
        return (type(value).__name__, [plain(one) for one in value])
    return value


def run(op, container):
    try:
        return repr(plain(op(container)))
    except Exception as error:
        return type(error).__name__


def iadd(c):
    c += [9]
    return plain(c)


def imul(c):
    c *= 2
    return plain(c)


def ior(c):
    c |= {"z": 0}
    return plain(c)


def setitem(key, value):
    def op(c):
        c[key] = value

    return op


def delitem(key):
    def op(c):
        del c[key]

    return op


LIST_OPS = [
    ("+", lambda c: c + [9]),
    ("radd", lambda c: [9] + c),
    ("in", lambda c: 1 in c),
    ("in nested", lambda c: [2] in c),
    ("del", delitem(0)),
    ("del slice", delitem(slice(0, 2))),
    ("==", lambda c: c == [3, 1, [2]]),
    ("!=", lambda c: c != [3, 1, [2]]),
    (">=", lambda c: c >= [3]),
    (">", lambda c: c > [3]),
    ("<=", lambda c: c <= [3]),
    ("<", lambda c: c < [3]),
    ("[i]", lambda c: c[0]),
    ("[-i]", lambda c: c[-1]),
    ("[a:b]", lambda c: c[0:2]),
    ("+=", iadd),
    ("*=", imul),
    ("iter", lambda c: list(iter(c))),
    ("len", lambda c: len(c)),
    ("bool", lambda c: bool(c)),
    ("*", lambda c: c * 2),
    ("rmul", lambda c: 2 * c),
    ("reversed", lambda c: list(reversed(c))),
    ("[i] =", setitem(0, 5)),
    ("[a:b] =", setitem(slice(0, 1), [7, 8])),
    ("hash", lambda c: hash(c)),
    ("sorted", lambda c: sorted(c[:2])),
    ("append", lambda c: c.append(4)),
    ("clear", lambda c: c.clear()),
    ("copy", lambda c: c.copy()),
    ("count", lambda c: c.count(1)),
    ("count nested", lambda c: c.count([2])),
    ("extend", lambda c: c.extend([5, 6])),
    ("index", lambda c: c.index(1)),
    ("index nested", lambda c: c.index([2])),
    ("insert", lambda c: c.insert(1, 9)),
    ("pop", lambda c: c.pop()),
    ("pop i", lambda c: c.pop(0)),
    ("remove", lambda c: c.remove(1)),
    ("remove nested", lambda c: c.remove([2])),
    ("remove missing", lambda c: c.remove(7)),
    ("reverse", lambda c: c.reverse()),
    ("sort", lambda c: (c.pop(), c.sort())),
    ("setattr", lambda c: setattr(c, "label", 1)),
    ("getattr missing", lambda c: c.label),
]

DICT_OPS = [
    ("in", lambda c: "a" in c),
    ("del", delitem("a")),
    ("==", lambda c: c == {"a": 1, "b": [2]}),
    ("!=", lambda c: c != {"a": 1, "b": [2]}),
    ("<", lambda c: c < {}),
    ("[k]", lambda c: c["b"]),
    ("[k] missing", lambda c: c["z"]),
    ("|=", ior),
    ("|", lambda c: c | {"z": 0}),
    ("ror", lambda c: {"z": 0} | c),
    ("iter", lambda c: list(iter(c))),
    ("len", lambda c: len(c)),
    ("bool", lambda c: bool(c)),
    ("reversed", lambda c: list(reversed(c))),
    ("[k] =", setitem("a", 5)),
    ("hash", lambda c: hash(c)),
    ("dict()", lambda c: dict(c)),
    ("sorted", lambda c: sorted(c)),
    ("+=", iadd),
    ("clear", lambda c: c.clear()),
    ("copy", lambda c: c.copy()),
    ("get", lambda c: c.get("a")),
    ("get default", lambda c: c.get("z", 0)),
    ("items", lambda c: c.items()),
    ("items ==", lambda c: c.items() == {"b": [2], "a": 1}.items()),
    ("keys", lambda c: c.keys()),
    ("values", lambda c: c.values()),
    ("keys &", lambda c: c.keys() & {"a"}),
    ("pop", lambda c: c.pop("a")),
    ("pop default", lambda c: c.pop("z", 0)),
    ("popitem", lambda c: c.popitem()),
    ("setdefault", lambda c: c.setdefault("z", 3)),
    ("setdefault present", lambda c: c.setdefault("a", 3)),
    ("update", lambda c: c.update({"a": 7}, c=8)),
    ("setattr", lambda c: setattr(c, "label", 1)),
    ("getattr missing", lambda c: c.label),
]


NESTED_OPS = [
    ("in", lambda c: {"a": 1} in c),
    ("==", lambda c: c == [{"a": 1}]),
    ("count", lambda c: c.count({"a": 1})),
    ("index", lambda c: c.index({"a": 1})),
    ("remove", lambda c: c.remove({"a": 1})),
]


def differences():
    """Each operation of Python's on a view against the same on the container,
    what it hands and what the container holds after; a dict's ref read as its
    value, as the view reads it. Left out: isinstance() and `**`, which the
    engine reads off the class, and the text of a ref, the point to think of."""
    out = []
    cases = (
        ("list", lambda: [3, 1, [2]], lambda: [3, 1, [2]], LIST_OPS),
        ("dict", lambda: {"a": 1, "b": [2]}, lambda: {"a": 1, "b": [2]}, DICT_OPS),
        ("dict of a ref", lambda: {"a": 1, "b": [2]}, lambda: {"a": ref(1), "b": [2]}, DICT_OPS),
        ("list of a dict of a ref", lambda: [{"a": 1}], lambda: [{"a": ref(1)}], NESTED_OPS),
    )
    for kind, raw_of, viewed_of, ops in cases:
        for name, op in ops:
            raw = raw_of()
            view = reactive(viewed_of())
            got = (run(op, raw), repr(plain(raw)))
            seen = (run(op, view), repr(plain(view)))
            if got != seen:
                out.append(f"{kind} {name}: {got} | view {seen}")
    return out
