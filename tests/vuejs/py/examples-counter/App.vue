<script setup lang="py">
from vue import ref

count = ref(0)
</script>

<template>
  {{ count }}
  <button @click="count += 1">Count</button>
</template>
