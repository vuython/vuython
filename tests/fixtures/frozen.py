from vue import readonly, reactive, shallow_readonly, is_reactive, is_readonly, is_proxy

state = reactive({"count": 0, "items": [1], "row": {"n": 1}})
frozen = readonly(state)


def write():
    """Each write through the readonly view, then what the state holds."""
    frozen["count"] = 1
    del frozen["count"]
    frozen["items"].append(2)
    frozen.update({"count": 2})
    frozen.get("row")["n"] = 2
    frozen.copy()["row"]["n"] = 3
    dict(frozen.items())["row"]["n"] = 4
    list(frozen.values())[2]["n"] = 5
    return repr(state)


def held():
    """What a view's get hands back: a view of the same kind; shallow, what the
    view it reads through hands, or the container itself."""
    return [
        is_reactive(state.get("row")),
        is_readonly(frozen.get("row")),
        is_reactive(shallow_readonly(state).get("row")),
        is_proxy(shallow_readonly({"row": {"n": 1}}).get("row")),
    ]
