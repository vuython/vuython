<script setup>
const title = defineModel()
const count = defineModel('count', { type: Number, default: 0 })
</script>

<template>
  <button @click="count += 1">{{ title }}: {{ count }}</button>
  <input v-model="title">
</template>
