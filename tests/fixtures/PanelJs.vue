<script setup>
import { ref } from 'vue'

const opened = ref(false)

function toggle() {
  opened.value = !opened.value
}

defineExpose({ toggle, opened })
</script>

<template>
  <p>{{ opened ? 'open' : 'closed' }}</p>
</template>
