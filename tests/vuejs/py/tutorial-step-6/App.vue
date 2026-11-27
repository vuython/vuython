<script setup lang="py">
from vue import ref

awesome = ref(True)


def toggle():
    pass
</script>

<template>
  <button @click="toggle">Toggle</button>
  <h1>Vue is awesome!</h1>
  <h1>Oh no 😢</h1>
</template>
