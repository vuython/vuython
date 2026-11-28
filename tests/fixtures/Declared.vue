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
</template>
