<script setup lang="py">
from vue import ref, computed

todos = ref([
    {"id": 0, "text": "Learn HTML", "done": True},
    {"id": 1, "text": "Learn Python", "done": False},
])
hide_done = ref(True)
shown = computed(lambda: [t for t in todos.value if not t["done"]] if hide_done.value else todos.value)
first = computed(lambda: todos.value[0] if todos.value else None)


def rename_first():
    todos.value[0]["text"] += "!"
</script>

<template>
  <ul>
    <li v-for="todo in shown" :key="todo['id']">
      <input type="checkbox" v-model="todo['done']">
      <span :class="{'done': todo['done']}">{{ todo["text"] }}</span>
    </li>
  </ul>
  <p v-if="first">First: {{ first["text"] }}, {{ 'done' if first["done"] else 'to do' }}</p>
  <button @click="rename_first">Rename first</button>
  <button @click="hide_done = not hide_done">{{ 'Show all' if hide_done else 'Hide done' }}</button>
</template>
