from vue import readonly, reactive

state = reactive({"count": 0, "items": [1]})
frozen = readonly(state)


def write():
    """Each write through the readonly view, then what the state holds."""
    frozen["count"] = 1
    del frozen["count"]
    frozen["items"].append(2)
    frozen.update({"count": 2})
    return repr(state)
