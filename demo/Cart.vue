<script setup lang="py">
from cart import lines, summary, empty
</script>

<template>
  <p class="summary">{{ summary }}</p>
  <ul class="lines">
    {% for line in lines %}
      <li>{{ line.name }}</li>
    {% endfor %}
  </ul>
  <button @click="empty">empty</button>
</template>
