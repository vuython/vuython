from vue import is_reactive, is_readonly, reactive, readonly


def got():
    """What get hands back of a key a view's dict holds not, the default as
    the caller handed it; of one it holds, the child through the view."""
    fallback = []
    state = reactive({"child": []})
    shown = readonly({"child": []})
    out = [state.get("absent", fallback) is fallback, shown.get("absent", fallback) is fallback]
    shown.get("absent", fallback).append(1)
    return out + [fallback == [1], is_reactive(state.get("child", fallback)), is_readonly(shown.get("child", fallback))]


def popped():
    """What pop hands back of a key a view's dict holds not, the default as
    the caller handed it; of one it holds, the child through the view."""
    fallback = []
    state = reactive({"child": []})
    return [state.pop("absent", fallback) is fallback, is_reactive(state.pop("child", fallback))]
