<script setup lang="py">
from vue import ref, reactive, use_id, use_template_ref, to_value, custom_ref, watch, on_watcher_cleanup, inject

field_id = use_id()
box = use_template_ref("box")
count = ref(0)
log = ref([])


def doubled_ref(source):
    def factory(track, trigger):
        def get():
            track()
            return source.value * 2

        def put(value):
            source.value = value // 2
            trigger()

        return {"get": get, "set": put}

    return custom_ref(factory)


doubled = doubled_ref(count)
watch(count, lambda now: log.value.append(f"now {now}"))


def cleaned(now, before):
    on_watcher_cleanup(lambda: log.value.append(f"cleanup {before}"))


watch(count, cleaned)


def measure():
    log.value.append(f"box {box.value.tagName}")


v_tint = {
    "mounted": lambda el, binding: el.setAttribute("data-tint", binding.value),
    "before_update": lambda el: el.setAttribute("data-updated", "yes"),
}


def v_mark(el, binding):
    el.setAttribute("data-mark", f"{binding.arg} {binding.value}")


def both():
    return ref("pear"), ref("apple")


first, second = both()


def index_ref():
    return ref(0)


index = index_ref()
rows = reactive(["pear", "fig"])
event = "meeting"
events = ["lunch"]
chosen_event = ref("")


def select(name, kind):
    chosen_event.value = f"{name}:{kind}"

made = inject("missing", lambda: "pear", True)
named = inject("missing", default_value=lambda: "fig", treat_default_as_factory=True)
</script>

<template>
  <label :for="field_id">Name</label>
  <input :id="field_id" ref="box">
  <p v-tint="'red'" v-mark:count="count">{{ count }} {{ doubled }} {{ to_value(lambda: count * 3) }}</p>
  <button @click="count += 1">Add</button>
  <button @click="doubled = 10">Ten</button>
  <button @click="measure">Measure</button>
  <ul>{% for line in log %}<li>{{ line }}</li>{% endfor %}</ul>
  <p class="pair">{{ first }}/{{ second }} {{ made }} {{ named }}</p>
  <button @click="first, second = second, first">Swap</button>
  <button @click="first, [second] = 'fig', ['kiwi']">Nested</button>
  <button @click="first = second = 'lime'">Chained</button>
  <p class="rows">{{ index }}:{{ rows[0] }}/{{ rows[1] }}</p>
  <button @click="index, rows[index] = 1, 'apple'">Index</button>
  <button @click="index = 0; rows[index] = 'kiwi'">Again</button>
  <button @click="if index == 0: index += 2">If</button>
  <button @click="for one in [3]: index = one">For</button>
  <button @click="index: int = 4">Annotated</button>
  <button @click="for index in [6]: pass">Looped</button>
  <p class="event">{{ chosen_event }}</p>
  <button @click="select(event, $event.type)">Event</button>
  {% for event in events %}<button @click="select(event, $event.type)">{{ event }}</button>{% endfor %}
</template>
