<script setup lang="py">
from vue import ref, provide
import Badge

color = ref("green")
provide("color", color)


def toggle():
    color.value = "red" if color.value == "green" else "green"
</script>

<template>
  <div class="row">
    <button @click="toggle">toggle</button>
    <Badge />
  </div>
</template>
