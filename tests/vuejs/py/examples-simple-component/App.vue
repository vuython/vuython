<script setup lang="py">
from vue import ref
import TodoItem

grocery_list = ref([
    {"id": 0, "text": "Vegetables"},
    {"id": 1, "text": "Cheese"},
    {"id": 2, "text": "Whatever else humans are supposed to eat"},
])
</script>

<template>
  <ol>
    {% for item in grocery_list %}<TodoItem

      :todo="item"
      :key="item['id']"
    ></TodoItem>{% endfor %}
  </ol>
</template>
