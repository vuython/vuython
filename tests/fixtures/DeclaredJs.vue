<script setup>
import { ref, reactive } from 'vue'
import GreetingJs from './GreetingJs.vue'
import StepperJs from './StepperJs.vue'
import PanelJs from './PanelJs.vue'
import LabelledJs from './LabelledJs.vue'
import KeptJs from './KeptJs.vue'
import DoneJs from './DoneJs.vue'

const label = ref('Steps')
const n = ref(2)
const word = ref('fig')
const panel = ref(null)
const fruit = reactive({ name: 'plum', class: { kept: true } })
const held = ref({ name: 'fig' })
const attributes = reactive({ title: 'pear' })
const classes = reactive({ on: true, off: false })
const base = reactive({ color: 'red' })
const over = reactive({ width: '1px' })

function togglePanel() {
  panel.value.toggle()
}

function ripen() {
  fruit.name = 'lime'
  fruit.class.dropped = true
  held.value.name = 'date'
  attributes.title = 'apple'
  classes.off = true
  over.width = '2px'
}

const listeners = reactive({ click: ripen })
const optional = ref({ name: 'kiwi' })
const clicks = ref(0)

function countClick() {
  clicks.value += 1
}

const handlers = ref({ click: countClick })

function dropTables() {
  optional.value = undefined
  handlers.value = undefined
}

const pulse = ref(0)
const keptSeen = []

function keepRef(el) {
  keptSeen.push(el !== null)
}

const spreadDone = ref('idle')
const boundDone = ref('idle')

function chooseSpread(label) {
  spreadDone.value = label
}

function chooseBound(label) {
  boundDone.value = label
}

const doneProps = { onDone: chooseSpread }
const noName = undefined
const nothing = { name: undefined }
const noAttribute = undefined
const noEvent = undefined
const emptyText = ref(undefined)
const keptRows = ref([{ id: 'A', start: 10, visible: true }, { id: 'B', start: 20, visible: true }])
const styleName = 'style'
const colors = reactive({ color: 'red' })
const listenerName = 'onDone'
const namedDone = ref('idle')

function chooseNamed(label) {
  namedDone.value = label
}

function recolor() {
  colors.color = 'blue'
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
  <LabelledJs />
  <LabelledJs name="fig" first-name="bob" other="fig" word="f1g" />
  <LabelledJs v-bind="fruit" />
  <LabelledJs v-bind="held" />
  <p class="spread" v-bind="attributes" :class="classes" :style="[base, over]">spread</p>
  <button v-on="listeners">Ripen</button>
  <LabelledJs title="fruit" v-bind="optional" />
  <p class="clicks">{{ clicks }}</p>
  <button v-on="handlers">Counted</button>
  <button @click="dropTables">Drop</button>
  <KeptJs :key="(pulse * 0 + 1) / 2" :ref="keepRef" />
  <button @click="pulse += 1">Pulse</button>
  <p class="kept-seen">{{ keptSeen.length ? 'seen' : 'unseen' }} {{ pulse }}</p>
  <DoneJs v-bind="doneProps" />
  <DoneJs :on-done="chooseBound" />
  <p class="done">{{ spreadDone }} {{ boundDone }}</p>
  <LabelledJs :name="noName" />
  <LabelledJs v-bind="nothing" />
  <p class="unnamed" :[noAttribute]="'x'" @[noEvent]="countClick">unnamed</p>
  <input class="empty" v-model="emptyText">
  <template v-for="row in keptRows" :key="row.id"><KeptJs v-if="row.visible" :label="row.id" :start="row.start" /></template>
  <button @click="keptRows.reverse()">Reverse</button>
  <KeptJs :[styleName]="colors" />
  <DoneJs :[listenerName]="chooseNamed" />
  <p class="named">{{ namedDone }}</p>
  <KeptJs v-bind="{ key: (pulse * 0 + 1) / 2, label: 'S', start: 5 }" />
  <button @click="recolor">Recolor</button>
</template>
