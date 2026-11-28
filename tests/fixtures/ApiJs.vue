<script setup>
import { ref, reactive, useId, useTemplateRef, toValue, customRef, watch, onWatcherCleanup, inject } from 'vue'

const fieldId = useId()
const box = useTemplateRef('box')
const count = ref(0)
const log = ref([])

function doubledRef(source) {
  return customRef((track, trigger) => ({
    get() {
      track()
      return source.value * 2
    },
    set(value) {
      source.value = Math.floor(value / 2)
      trigger()
    }
  }))
}

const doubled = doubledRef(count)
watch(count, (now) => log.value.push(`now ${now}`))
watch(count, (now, before) => {
  onWatcherCleanup(() => log.value.push(`cleanup ${before}`))
})

function measure() {
  log.value.push(`box ${box.value.tagName}`)
}

const vTint = {
  mounted: (el, binding) => el.setAttribute('data-tint', binding.value),
  beforeUpdate: (el) => el.setAttribute('data-updated', 'yes')
}

function vMark(el, binding) {
  el.setAttribute('data-mark', `${binding.arg} ${binding.value}`)
}

function both() {
  return [ref('pear'), ref('apple')]
}

const [first, second] = both()

function indexRef() {
  return ref(0)
}

const index = indexRef()
const rows = reactive(['pear', 'fig'])
const event = 'meeting'
const events = ['lunch']
const chosenEvent = ref('')

function select(name, kind) {
  chosenEvent.value = `${name}:${kind}`
}
const made = inject('missing', () => 'pear', true)
const named = inject('missing', () => 'fig', true)
</script>

<template>
  <label :for="fieldId">Name</label>
  <input :id="fieldId" ref="box">
  <p v-tint="'red'" v-mark:count="count">{{ count }} {{ doubled }} {{ toValue(() => count * 3) }}</p>
  <button @click="count += 1">Add</button>
  <button @click="doubled = 10">Ten</button>
  <button @click="measure">Measure</button>
  <ul><li v-for="line in log">{{ line }}</li></ul>
  <p class="pair">{{ first }}/{{ second }} {{ made }} {{ named }}</p>
  <button @click="[first, second] = [second, first]">Swap</button>
  <button @click="[first, [second]] = ['fig', ['kiwi']]">Nested</button>
  <button @click="first = second = 'lime'">Chained</button>
  <p class="rows">{{ index }}:{{ rows[0] }}/{{ rows[1] }}</p>
  <button @click="[index, rows[index]] = [1, 'apple']">Index</button>
  <button @click="index = 0; rows[index] = 'kiwi'">Again</button>
  <button @click="if (index === 0) index += 2;">If</button>
  <button @click="for (const one of [3]) index = one;">For</button>
  <button @click="index = 4">Annotated</button>
  <button @click="for (index of [6]);">Looped</button>
  <p class="event">{{ chosenEvent }}</p>
  <button @click="select(event, $event.type)">Event</button>
  <button v-for="event in events" @click="select(event, $event.type)">{{ event }}</button>
</template>
