<script setup>
import { ref } from 'vue'

const title = defineModel()
const count = defineModel('count', { type: Number, default: 0 })
const word = defineModel('word', { default: 'pear', get: (value) => value.toUpperCase(), set: (value) => value.repeat(2) })
const prefix = ref('>')
const label = defineModel('label', {
  default: 'pear',
  get: (value) => prefix.value + value,
  set: (value) => (value.startsWith(prefix.value) ? value.slice(prefix.value.length) : value)
})
</script>

<template>
  <button @click="count += 1">{{ title }}: {{ count }}</button>
  <input v-model="title">
  <input v-model="word">
  <button @click="prefix = '*'">{{ label }}</button>
  <input v-model="label">
</template>
