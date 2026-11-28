<script setup>
import { ref } from 'vue'
import GreetingJs from './GreetingJs.vue'
import StepperJs from './StepperJs.vue'
import PanelJs from './PanelJs.vue'

const label = ref('Steps')
const n = ref(2)
const word = ref('fig')
const panel = ref(null)

function togglePanel() {
  panel.value.toggle()
}
</script>

<template>
  <GreetingJs />
  <GreetingJs name="Ada" :count="3" loud />
  <GreetingJs :tags="['a', 'b']" :count="0" />
  <StepperJs v-model="label" v-model:count="n" v-model:word="word" />
  <StepperJs />
  <p class="name">{{ label }} {{ n }} {{ word }}</p>
  <PanelJs ref="panel" />
  <button @click="togglePanel">Toggle</button>
  <p>{{ panel && panel.opened ? 'parent sees open' : 'parent sees closed' }}</p>
</template>
