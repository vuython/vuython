<script setup>
defineProps({
  name: { type: String, default: 'world' },
  count: { type: Number, default: 1, validator: (n) => n > 0 },
  tags: { type: Array, default: () => [] },
  loud: Boolean
})
</script>

<template>
  <p :class="{ loud: loud }">Hello {{ name }} x{{ count }}, {{ tags.length }} tags, {{ loud ? 'loud' : 'quiet' }}</p>
</template>
