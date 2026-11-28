from vue import computed, is_reactive, reactive, to_raw, watch_effect

state = reactive({"label": "pear", "tags": ["a"]})
get = state.get
values = state.values
items = state.items
copy = state.copy
keys = state.keys
count = state["tags"].count
captured = computed(lambda: [get("label"), len(values()), len(items()), len(copy()), len(list(keys())), count("a")])
log = reactive([])
runs = []


def note():
    runs.append(1)
    log.append(len(runs))


watch_effect(note, flush="sync")
filed = reactive({})
row = filed.setdefault("child", {"label": "pear"})
picked = computed(lambda: row["label"])
handed = [
    is_reactive(row),
    is_reactive(reactive([{"n": 1}]).pop()),
    is_reactive(reactive({"k": {"n": 1}}).pop("k")),
    is_reactive(reactive({"k": {"n": 1}}).popitem()[1]),
]


def by_slice():
    key = slice(0, 3)
    raw = {key: 7}
    keyed = reactive(raw)
    child = reactive({"n": 1})
    keyed[slice(1, 2)] = [child]
    return [raw[key], keyed[key], to_raw(keyed)[slice(1, 2)][0] is child]
