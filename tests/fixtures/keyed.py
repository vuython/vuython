from vue import reactive, readonly, ref


def iterated():
    """The key a view's dict is walked by, a ref, as the dict holds it, and
    what it reads there."""
    key = ref("pear")
    out = []
    for made in (reactive, readonly):
        state = made({key: "apple"})
        found = next(iter(state))
        out += [found is key, state[found], [*state][0] is key]
    return out
