<script setup>
import { ref } from 'vue'
import ItemsJs from './ItemsJs.vue'

const attributeName = ref('title')
const eventName = ref('click')
const slotName = ref('footer')
const count = ref(0)

function swap() {
  attributeName.value = 'data-note'
  eventName.value = 'dblclick'
  slotName.value = 'item'
}

function add() {
  count.value += 1
}
</script>

<template>
  <button class="target" :[attributeName]="'hello'" @[eventName]="add">{{ count }}</button>
  <button class="swap" @click="swap">swap</button>
  <ItemsJs :items="[{ id: 1, name: 'pear' }]">
    <template #[slotName]="slotted"><i>{{ "['" + Object.keys(slotted).sort().join("', '") + "']" }}</i></template>
  </ItemsJs>
</template>
