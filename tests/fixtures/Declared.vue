<script setup lang="py">
from vue import ref, reactive
import Greeting
import Stepper
import Panel
import Labelled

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
</template>
