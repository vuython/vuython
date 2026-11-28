<script setup>
import { ref } from 'vue'
import ItemsJs from './ItemsJs.vue'
import PanelJs from './PanelJs.vue'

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

const listeners = { click: add }
const attributes = { title: 'bound', 'data-kind': 'plain' }
const listed = { items: [{ id: 2, name: 'fig' }] }
const shown = PanelJs
const told = ref('')

function tell(event) {
  told.value = event.type
}

const many = { click: [add, tell] }
const picked = ref('')

function pick(event) {
  picked.value += event.type
}

const handlers = { pick }
const boxes = [{ go: pick }]
const items = [{ id: 3, name: 'kiwi' }]
const title = ref('plain')
const dataKind = ref('short')

function renote() {
  title.value = 'changed'
  dataKind.value = 'long'
}
</script>

<template>
  <button class="target" :[attributeName]="'hello'" @[eventName]="add">{{ count }}</button>
  <button class="swap" @click="swap">swap</button>
  <button class="listened" v-on="listeners">{{ count }}</button>
  <button class="many" v-on="many">{{ told }}</button>
  <button class="indexed" @click="handlers['pick']">{{ picked }}</button>
  <button class="nested" @click="boxes[0]['go']">{{ picked }}</button>
  <ItemsJs :items></ItemsJs>
  <span class="short" :title :data-kind>{{ title }}</span>
  <button class="renote" @click="renote">renote</button>
  <span v-bind="attributes">bound</span>
  <ItemsJs v-bind="listed"></ItemsJs>
  <component :is="PanelJs"></component>
  <component :is="count < 2 ? shown : 'em'">or</component>
  <ItemsJs :items="[{ id: 1, name: 'pear' }]">
    <template #[slotName]="slotted"><i>{{ "['" + Object.keys(slotted).sort().join("', '") + "']" }}</i></template>
  </ItemsJs>
</template>
