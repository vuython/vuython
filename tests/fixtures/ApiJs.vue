<script setup>
import { ref, useId, useTemplateRef, toValue, customRef, watch, onWatcherCleanup } from 'vue'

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
</script>

<template>
  <label :for="fieldId">Name</label>
  <input :id="fieldId" ref="box">
  <p v-tint="'red'" v-mark:count="count">{{ count }} {{ doubled }} {{ toValue(() => count * 3) }}</p>
  <button @click="count += 1">Add</button>
  <button @click="doubled = 10">Ten</button>
  <button @click="measure">Measure</button>
  <ul><li v-for="line in log">{{ line }}</li></ul>
</template>
