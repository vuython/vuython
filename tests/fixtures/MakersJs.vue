<script setup>
import { ref as stampRef } from 'vue'

function ref() {
  return 'pear'
}

let label = ref()
const stamp = stampRef(0)
</script>

<template>
  <output>{{ label }}:{{ stamp }}</output>
  <button @click="label = 'apple'; stamp += 1">Change</button>
</template>
