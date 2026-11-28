from vue import computed, reactive, watch_effect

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
