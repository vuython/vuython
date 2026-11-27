<script setup lang="py">
from vue import ref

text = ref("")


def on_input(e):
    text.value = e.target.value
</script>

<template>
  <input :value="text" @input="on_input" placeholder="Type here">
  <p>{{ text }}</p>
</template>
