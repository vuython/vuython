<script setup>
const title = defineModel()
const count = defineModel('count', { type: Number, default: 0 })
const word = defineModel('word', { default: 'pear', get: (value) => value.toUpperCase(), set: (value) => value.repeat(2) })
</script>

<template>
  <button @click="count += 1">{{ title }}: {{ count }}</button>
  <input v-model="title">
  <input v-model="word">
</template>
