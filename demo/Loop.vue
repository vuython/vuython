<script setup lang="py">
from vue import ref

query = ref("")
fruits = ref(["apple", "banana", "cherry", "fig"])
</script>

<template>
  <input v-model="query" placeholder="filter" aria-label="filter">
  <ul class="lines">
    {% for fruit in fruits if query.lower() in fruit %}
      <li :key="fruit" class="{{ loop.cycle('odd', 'even') }}">
        {{ loop.index }}/{{ loop.length }} {{ fruit }}{{ ', first' if loop.first else '' }}{{ ', last' if loop.last else '' }}
      </li>
    {% else %}
      <li>no fruit</li>
    {% endfor %}
  </ul>
</template>
