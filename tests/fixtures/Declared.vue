<script setup lang="py">
from vue import ref
import Greeting
import Stepper
import Panel
import Labelled

label = ref("Steps")
n = ref(2)
word = ref("fig")
panel = ref(None)


def toggle_panel():
    panel.value.toggle()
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
</template>
