<script setup lang="py">
from vue import ref, shallow_ref, computed, watch, watch_effect, reactive, readonly, shallow_reactive, shallow_readonly, to_raw, mark_raw, is_ref, is_reactive, is_readonly, is_proxy, to_ref, to_refs
import Titled
import MutatorJs

state = reactive({"count": 0, "items": [1, 2]})
frozen = readonly(state)
shallow = shallow_reactive({"inner": {"n": 0}, "label": "a"})
shallow_frozen = shallow_readonly({"inner": {"n": 0}})
holder = ref(mark_raw({"n": 0}))
refs = to_refs(state)
name = ref("Dune")
flags = [
    is_reactive(state), is_readonly(state), is_proxy(state),
    is_reactive(frozen), is_readonly(frozen), is_proxy(frozen),
    is_reactive(shallow), is_proxy({"a": 1}), is_readonly(shallow_frozen),
    to_raw(state) is to_raw(frozen), reactive(holder.value) is holder.value,
    ref(name) is name,
]
base = ref(2)


def halve(value):
    base.value = value // 2


double = computed({"get": lambda: base.value * 2, "set": halve})
listed = ref([1])
old = listed.value
chosen = computed(lambda: listed.value)
seen = []
runs = ref(0)


def on_listed():
    len(listed.value)
    seen.append("listed")


def on_chosen():
    len(chosen.value)
    seen.append("chosen")


watch_effect(on_listed)
watch_effect(on_chosen)
model = reactive({"count": 1, "inner": {"n": 0}})
noticed = ref(0)
paired = ref(0)
alone = ref(0)


def notice(now, before):
    noticed.value += 1 if now is model and before is model else 100


def pair(now, before):
    paired.value += 1 if now[0] is model else 100


def notice_alone():
    alone.value += 1


watch(model, notice)
watch([model, base], pair)
watch(shallow, notice_alone)


def model_count():
    model["count"] += 1


def model_deep():
    model["inner"]["n"] += 1


def set_double():
    double.value = 10


def swap():
    listed.value = mark_raw([9])


def touch_old():
    old.append(2)


def count():
    runs.value = len(seen)


def bump():
    state["count"] += 1
    state["items"].append(len(state["items"]) + 1)


def deep():
    shallow["inner"]["n"] += 1


def frozen_deep():
    shallow_frozen["inner"]["n"] += 1


def raw():
    holder.value["n"] += 1


def top():
    shallow["label"] += "b"


def via_ref():
    refs["count"].value += 10


def write_frozen():
    frozen["count"] = 99
    frozen["items"].append(0)


blank = reactive({"given": None})
label = to_ref(blank, "label")
given = to_ref(blank, "given", "fallback")


def pick_label():
    label.value = "picked"


nested = reactive({"child": {"field": 0}})
field_one = {"child": {"field": 1}}
one_deep = ref(0)
two_deep = ref(0)


def on_one(*_):
    one_deep.value += 1


def on_two(*_):
    two_deep.value += 1


watch(nested, on_one, deep=1)
watch(nested, on_two, deep=2)
whole = ref("")


def on_whole():
    whole.value = str(nested == field_one)


watch_effect(on_whole)


def nested_field():
    nested["child"]["field"] += 1


def nested_child():
    nested["child"] = {"field": 0}


got = ref(0)


def on_got(*_):
    got.value += 1


watch(lambda: nested, on_got, deep=True)
watch(lambda: nested["child"], on_got, deep=1)
watch(shallow_ref(nested), on_got, deep=True)
watch(ref(nested), on_got, deep=True)
watch(computed(lambda: nested), on_got, deep=True)
one = {"child": {"n": 0}}
two = {"child": {"n": 0}}
long_first = reactive({"via": {"shared": one}, "near": one})
short_first = reactive({"near": two, "via": {"shared": two}})
long_count = ref(0)
short_count = ref(0)


def on_long(*_):
    long_count.value += 1


def on_short(*_):
    short_count.value += 1


watch(long_first, on_long, deep=3)
watch(short_first, on_short, deep=3)


def near_change():
    long_first["near"]["child"]["n"] += 1
    short_first["near"]["child"]["n"] += 1


shared = {"n": 1}
holding = reactive({"shared": shared})
same = [
    reactive(shared) is reactive(shared), holding["shared"] is reactive(shared),
    readonly(shared) is readonly(shared), readonly(holding) is readonly(holding),
    readonly(holding)["shared"] is readonly(reactive(shared)), is_reactive(readonly(holding)["shared"]),
    shallow_reactive(shared) is shallow_reactive(shared), shallow_readonly(shared) is shallow_readonly(shared),
    readonly(shared) is not readonly(reactive(shared)), shallow_reactive(shared) is not reactive(shared),
]
kept = reactive({"value": 0})
holds = shallow_reactive({"kept": kept})
held = ref(0)
held_two = ref(0)
held_got = ref(0)


def on_held(*_):
    held.value += 1


def on_held_two(*_):
    held_two.value += 1


def on_held_got(*_):
    held_got.value += 1


watch(holds, on_held, deep=True)
watch(holds, on_held_two, deep=2)
watch(lambda: holds, on_held_got, deep=True)


def kept_change():
    kept["value"] += 1


item = ref("pear")
boxed = reactive({"child": {"item": item}})
raw_boxed = shallow_reactive({"raw": {"item": item}})
boxed_count = ref(0)
raw_count = ref(0)
handed_count = ref(0)


def on_boxed(*_):
    boxed_count.value += 1


def on_raw(*_):
    raw_count.value += 1


def on_handed(*_):
    handed_count.value += 1


watch(boxed, on_boxed, deep=True)
watch(raw_boxed, on_raw, deep=True)
watch(lambda: [item], on_handed, deep=True)


def item_change():
    item.value = "apple"


first_dict = {"child": {"n": 0}}
second_dict = {"child": {"n": 0}}
shallow_first = reactive({"a": shallow_reactive(first_dict), "b": reactive(first_dict)})
deep_first = reactive({"b": reactive(second_dict), "a": shallow_reactive(second_dict)})
shallow_count = ref(0)
deep_count = ref(0)


def on_shallow_first(*_):
    shallow_count.value += 1


def on_deep_first(*_):
    deep_count.value += 1


watch(shallow_first, on_shallow_first, deep=True)
watch(deep_first, on_deep_first, deep=True)


def views_change():
    shallow_first["b"]["child"]["n"] += 1
    deep_first["b"]["child"]["n"] += 1


native = shallow_reactive(js.Object.new())
native.count = 0
native_list = shallow_reactive(js.Array.new())
native_hits = ref(0)
native_deep = ref(0)
native_listed = ref(0)


def on_native(*_):
    native_hits.value += 1


def on_native_deep(*_):
    native_deep.value += 1


def on_native_listed(*_):
    native_listed.value += 1


watch(native, on_native, flush="sync")
watch(native, on_native_deep, deep=True)
watch(native_list, on_native_listed)
native_same = ref("")


def on_native_same(now, before):
    native_same.value = f"{now is native_list} {before is native_list} {is_reactive(now)}"


watch(native_list, on_native_same)


def native_change():
    native.count += 1
    native_list.push(native.count)


counted = reactive({"count": 0})
direct_one = ref(0)
listed_one = ref(0)
listed_two = ref(0)
listed_getter = ref(0)


def on_direct_one(*_):
    direct_one.value += 1


def on_listed_one(*_):
    listed_one.value += 1


def on_listed_two(*_):
    listed_two.value += 1


def on_listed_getter(*_):
    listed_getter.value += 1


watch(counted, on_direct_one, deep=1)
watch([counted], on_listed_one, deep=1)
watch([counted], on_listed_two, deep=2)
watch([lambda: counted], on_listed_getter, deep=2)


def counted_change():
    counted["count"] += 1


inner_child = reactive({"label": "pear"})
locked = readonly(reactive({"child": inner_child}))


def locked_write():
    locked["child"]["label"] = "apple"


computed_flags = [
    is_readonly(chosen), is_readonly(double), is_readonly(to_ref(lambda: 1)),
    is_proxy(chosen), is_proxy(to_ref(lambda: 1)), is_proxy(name), is_proxy(state), is_proxy(frozen),
]
layered = reactive({"child": {"label": "pear"}})
shallow_layer = shallow_readonly(layered)
layered_label = computed(lambda: shallow_layer["child"]["label"])
read_layer = readonly(shallow_reactive({"child": {"label": "pear"}}))
layer_flags = [
    is_reactive(shallow_layer["child"]), is_readonly(shallow_layer["child"]),
    is_reactive(read_layer["child"]), is_readonly(read_layer["child"]),
    is_reactive(read_layer), shallow_readonly(layered) is shallow_layer,
]


def layer_change():
    layered["child"]["label"] = "apple"


original = ref("pear")
row = reactive({"label": original})
loose = ref("fig")
flat = shallow_reactive({"label": loose})
loose_label = to_ref(flat, "label")
listed_ref = ref("plum")
listed_label = to_ref(reactive([listed_ref]), 0)
always = computed(lambda: "kept")
fixed = reactive({"label": always})


def write_through():
    row["label"] = "apple"
    loose_label.value = "kiwi"
    listed_label.value = "date"
    fixed["label"] = "lost"


level = ref(2)


def retain(previous):
    return level.value if level.value <= 3 else previous


kept_level = computed(retain)
kept_writable = computed({"get": lambda previous=None: level.value if level.value <= 3 else previous, "set": lambda value: None})
first_time = computed(lambda previous: "none" if previous is None else previous)


def raise_level():
    level.value = 4


raw_js = js.Object.new()
raw_js.label = "pear"
js_state = reactive(raw_js)
js_same = js_state is reactive(raw_js)


def js_change():
    js_state["label"] = "apple"


ref_rows = reactive([ref("pear")])
ref_plain = {"id": ref("fig")}
stored_child = reactive({"n": 1})
stored = reactive({})
stored_rows = reactive([])
stored_flat = shallow_reactive({})
stored_shallow = shallow_reactive({"n": 2})
stored_sliced = reactive([None])


def store():
    stored["child"] = stored_child
    stored.update({"again": stored_child})
    stored_rows.append(stored_child)
    stored_rows.extend([stored_child])
    stored_rows.insert(0, stored_child)
    stored.setdefault("kept", stored_child)
    stored["flat"] = stored_shallow
    stored_flat["child"] = stored_child
    stored_sliced[:] = [stored_child]


label_row = reactive({"label": ref("pear")})
label_counts = reactive([0, 0, 0])


def counting(at):
    def count(*_):
        label_counts[at] += 1

    return count


watch(label_row, counting(0), deep=False, flush="sync")
watch(label_row, counting(1), deep=1, flush="sync")
watch(label_row, counting(2), deep=2, flush="sync")


def relabel():
    label_row["label"] = "apple"


locked_rows = readonly(["pear", ["fig"]])
sliced = locked_rows[:]
copied = locked_rows.copy()
sliced[0] = "apple"
copied[0] = "apple"
first_js = js.Object.new()
first_js.label = "pear"
mixed = reactive({"child": first_js})
second_js = js.Object.new()
second_js.label = "pear"
assigned = reactive({})
assigned["child"] = reactive(second_js)
mixed_labels = computed(lambda: f'{mixed["child"].label} {assigned["child"].label} {is_reactive(mixed["child"])} {is_readonly(readonly(mixed)["child"])}')


def mixed_change():
    mixed["child"].label = "apple"
    assigned["child"].label = "apple"


shallow_native = js.Object.new()
shallow_native.label = "pear"
native_child = shallow_reactive(shallow_native)
js_parent = reactive({"child": native_child})
js_hits = reactive([0, 0, 0])


def js_counting(at):
    def count(*_):
        js_hits[at] += 1

    return count


watch(js_parent, js_counting(0), deep=1, flush="sync")
watch(js_parent, js_counting(1), deep=2, flush="sync")
watch(js_parent, js_counting(2), deep=True, flush="sync")


def native_relabel():
    native_child.label = "apple"


update_ref = ref("pear")
updated = reactive({"label": update_ref})


def update_label():
    updated.update({"label": "apple"})


js_item_raw = js.Object.new()
js_item_raw.label = "pear"
js_item = ref(js_item_raw)
js_item_summary = computed(lambda: js_item.value.label)
first_raw = js.Object.new()
first_raw.label = "pear"
first_ref = ref(first_raw)
second_raw = js.Object.new()
second_raw.label = "fig"
second_ref = ref(second_raw)
reassigned = reactive([0])


def count_reassigned(*_):
    reassigned[0] += 1


watch(first_ref, count_reassigned, flush="sync")
watch(second_ref, count_reassigned, flush="sync")


def reassign():
    first_ref.value = first_ref.value
    second_ref.value = second_raw


slice_flags = [type(sliced) is list, is_readonly(sliced[1]), is_reactive(reactive(["a", ["b"]])[:]), is_reactive(reactive(["a", ["b"]])[:][1])]


def stored_flags():
    held = to_raw(stored)
    child = to_raw(stored_child)
    return [
        is_reactive(held.get("child")), held.get("again") is child, all(one is child for one in to_raw(stored_rows)),
        held.get("kept") is child, held.get("flat") is stored_shallow, to_raw(stored_flat).get("child") is stored_child,
        stored.get("child") is stored_child, to_raw(stored_sliced)[0] is child,
    ]
</script>

<template>
  <p class="flags">{{ ', '.join(str(one) for one in flags) }}</p>
  <p class="state">{{ state.count }} {{ len(state["items"]) }} {{ frozen.count }} {{ len(frozen["items"]) }} {{ refs.count.value }}</p>
  <p class="shallow">{{ shallow.inner.n }} {{ shallow.label }} {{ shallow_frozen.inner.n }} {{ holder.n }}</p>
  <Titled v-model:title="name"></Titled>
  <p class="name">{{ name }}</p>
  <button @click="bump">bump</button>
  <button @click="deep">deep</button>
  <button @click="frozen_deep">frozen deep</button>
  <button @click="raw">raw</button>
  <button @click="top">top</button>
  <button @click="via_ref">via ref</button>
  <button @click="write_frozen">write frozen</button>
  <p class="computed">{{ base }}/{{ double }}</p>
  <button @click="set_double">set double</button>
  <p class="runs">{{ runs }}</p>
  <button @click="swap">swap</button>
  <button @click="touch_old">touch old</button>
  <button @click="count">count</button>
  <p class="watched">{{ noticed }} {{ paired }} {{ alone }}</p>
  <button @click="model_count">model count</button>
  <button @click="model_deep">model deep</button>
  <p class="to-ref">{{ label }} {{ given }} {{ blank.get("label") }}</p>
  <button @click="pick_label">pick label</button>
  <p class="depth">{{ one_deep }}/{{ two_deep }} {{ whole }}</p>
  <button @click="nested_field">nested field</button>
  <button @click="nested_child">nested child</button>
  <p class="getter">{{ got }}</p>
  <p class="paths">{{ long_count }}/{{ short_count }}</p>
  <button @click="near_change">near change</button>
  <p class="same">{{ ', '.join(str(one) for one in same) }}</p>
  <p class="held">{{ held }}/{{ held_two }}/{{ held_got }}</p>
  <button @click="kept_change">kept change</button>
  <p class="refs">{{ item }} {{ boxed_count }}/{{ raw_count }}/{{ handed_count }}</p>
  <button @click="item_change">item change</button>
  <p class="views">{{ shallow_count }}/{{ deep_count }}</p>
  <button @click="views_change">views change</button>
  <p class="native">{{ native.count }} {{ native_hits }}/{{ native_deep }}/{{ native_listed }} {{ native_same }}</p>
  <button @click="native_change">native change</button>
  <p class="sources">{{ direct_one }}/{{ listed_one }}/{{ listed_two }}/{{ listed_getter }}</p>
  <button @click="counted_change">counted change</button>
  <p class="locked">{{ is_readonly(locked["child"]) }} {{ is_reactive(locked["child"]) }} {{ locked["child"]["label"] }}</p>
  <button @click="locked_write">locked write</button>
  <p class="computed-flags">{{ ', '.join(str(one) for one in computed_flags) }}</p>
  <p class="layers">{{ layered_label }} {{ ', '.join(str(one) for one in layer_flags) }}</p>
  <button @click="layer_change">layer change</button>
  <p class="through">{{ row["label"] }} {{ original }} {{ loose_label }} {{ loose }} {{ listed_label }} {{ listed_ref }} {{ fixed["label"] }} {{ is_ref(flat["label"]) }}</p>
  <button @click="write_through">write through</button>
  <p class="previous">{{ kept_level }} {{ kept_writable }} {{ first_time }}</p>
  <button @click="raise_level">raise level</button>
  <p class="js-state">{{ js_same }} {{ js_state["label"] }} {{ js_state.label }} {{ is_reactive(js_state) }}</p>
  <button @click="js_change">js change</button>
  <p class="shown">{{ ref_rows[0] }} {{ ref_plain["id"] }} <span v-text="ref_rows[0]"></span></p>
  <p class="stored">{{ ', '.join(str(one) for one in stored_flags()) }}</p>
  <button @click="store">store</button>
  <p class="unwrapped">{{ label_row["label"] }}:{{ label_counts[0] }}/{{ label_counts[1] }}/{{ label_counts[2] }}</p>
  <button @click="relabel">relabel</button>
  <p class="mixed">{{ mixed_labels }}</p>
  <button @click="mixed_change">mixed change</button>
  <p class="js-watched">{{ js_parent["child"].label }}:{{ js_hits[0] }}/{{ js_hits[1] }}/{{ js_hits[2] }}</p>
  <button @click="native_relabel">native relabel</button>
  <p class="updated">{{ update_ref }} {{ updated["label"] }} {{ is_ref(to_raw(updated)["label"]) }}</p>
  <button @click="update_label">update label</button>
  <p class="js-item">{{ is_reactive(js_item) }}:{{ js_item_summary }}</p>
  <MutatorJs :item="js_item" />
  <p class="reassigned">{{ is_reactive(first_ref) }} {{ is_reactive(second_ref) }} {{ reassigned[0] }}</p>
  <button @click="reassign">reassign</button>
  <p class="sliced">{{ locked_rows[0] }}/{{ sliced[0] }}/{{ copied[0] }} {{ ', '.join(str(one) for one in slice_flags) }}</p>
</template>
