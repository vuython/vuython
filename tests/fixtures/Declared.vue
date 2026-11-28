<script setup lang="py">
from vue import ref, reactive
import Greeting
import Stepper
import Panel
import Labelled
import Kept
import Done

label = ref("Steps")
n = ref(2)
word = ref("fig")
panel = ref(None)
fruit = reactive({"name": "plum", "class": {"kept": True}})
held = ref({"name": "fig"})
attributes = reactive({"title": "pear"})
classes = reactive({"on": True, "off": False})
base = reactive({"color": "red"})
over = reactive({"width": "1px"})


def toggle_panel():
    panel.value.toggle()


def ripen():
    fruit["name"] = "lime"
    fruit["class"]["dropped"] = True
    held.value["name"] = "date"
    attributes["title"] = "apple"
    classes["off"] = True
    over["width"] = "2px"


listeners = reactive({"click": ripen})
optional = ref({"name": "kiwi"})
clicks = ref(0)


def count_click():
    clicks.value += 1


handlers = ref({"click": count_click})


def drop_tables():
    optional.value = None
    handlers.value = None


pulse = ref(0)
kept_seen = []


def keep_ref(el):
    kept_seen.append(el is not None)


spread_done = ref("idle")
bound_done = ref("idle")


def choose_spread(label):
    spread_done.value = label


def choose_bound(label):
    bound_done.value = label


done_props = {"onDone": choose_spread}
no_name = None
nothing = {"name": None}
no_attribute = None
no_event = None
empty_text = ref(None)
kept_rows = ref([{"id": "A", "start": 10, "visible": True}, {"id": "B", "start": 20, "visible": True}])
style_name = "style"
colors = reactive({"color": "red"})
listener_name = "onDone"
named_done = ref("idle")


def choose_named(label):
    named_done.value = label


def recolor():
    colors["color"] = "blue"
</script>

<template>
  <Greeting />
  <Greeting name="Ada" :count="3" loud />
  <Greeting :tags="['a', 'b']" :count="0" />
  <Stepper v-model="label" v-model:count="n" v-model:word="word" />
  <Stepper />
  <p class="name">{{ label }} {{ n }} {{ word }}</p>
  <Panel ref="panel" />
  <button @click="toggle_panel">Toggle</button>
  <p>{{ 'parent sees open' if panel and panel.opened else 'parent sees closed' }}</p>
  <Labelled />
  <Labelled name="fig" first-name="bob" other="fig" word="f1g" />
  <Labelled v-bind="fruit" />
  <Labelled v-bind="held" />
  <p class="spread" v-bind="attributes" :class="classes" :style="[base, over]">spread</p>
  <button v-on="listeners">Ripen</button>
  <Labelled title="fruit" v-bind="optional" />
  <p class="clicks">{{ clicks }}</p>
  <button v-on="handlers">Counted</button>
  <button @click="drop_tables">Drop</button>
  <Kept :key="(pulse * 0 + 1) / 2" :ref="keep_ref" />
  <button @click="pulse += 1">Pulse</button>
  <p class="kept-seen">{{ 'seen' if kept_seen else 'unseen' }} {{ pulse }}</p>
  <Done v-bind="done_props" />
  <Done :on-done="choose_bound" />
  <p class="done">{{ spread_done }} {{ bound_done }}</p>
  <Labelled :name="no_name" />
  <Labelled v-bind="nothing" />
  <p class="unnamed" :[no_attribute]="'x'" @[no_event]="count_click">unnamed</p>
  <input class="empty" v-model="empty_text">
  {% for row in kept_rows %}{% if row.visible %}<Kept :key="row.id" :label="row.id" :start="row.start" />{% endif %}{% endfor %}
  <button @click="kept_rows.reverse()">Reverse</button>
  <Kept :[style_name]="colors" />
  <Done :[listener_name]="choose_named" />
  <p class="named">{{ named_done }}</p>
  <Kept v-bind="{'key': (pulse * 0 + 1) / 2, 'label': 'S', 'start': 5}" />
  <button @click="recolor">Recolor</button>
</template>
