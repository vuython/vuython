<script setup lang="py">
from vue import ref

awesome = ref(True)


def toggle():
    awesome.value = not awesome.value
</script>

<template>
  <button @click="toggle">Toggle</button>
  {% if awesome %}<h1>Vue is awesome!</h1>
  {% else %}<h1>Oh no 😢</h1>{% endif %}
</template>
