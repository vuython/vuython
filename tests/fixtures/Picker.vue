<script setup lang="py">
from vue import ref
import Choice

items = ref([{"name": "ink"}, {"name": "pen"}])
chosen = ref(None)
</script>

<template>
  <ul>
    <Choice v-for="item in items" :item="item" :chosen="chosen" :key-id="id(item)" @pick="chosen = $event"></Choice>
  </ul>
  <p>{{ chosen["name"] if chosen else 'none' }}, {{ 'found' if chosen in items else 'not found' }}</p>
</template>
