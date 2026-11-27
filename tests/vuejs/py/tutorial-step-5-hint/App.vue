<script setup lang="py">
from vue import ref

text = ref("")
</script>

<template>
  <input v-model="text" placeholder="Type here">
  <p>{{ text }}</p>
</template>
