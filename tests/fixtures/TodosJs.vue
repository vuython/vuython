<script setup>
import { ref, computed } from 'vue'

const todos = ref([
  { id: 0, text: 'Learn HTML', done: true },
  { id: 1, text: 'Learn Python', done: false }
])
const hideDone = ref(true)
const shown = computed(() => (hideDone.value ? todos.value.filter((t) => !t.done) : todos.value))
const first = computed(() => (todos.value.length ? todos.value[0] : null))

function renameFirst() {
  todos.value[0].text += '!'
}
</script>

<template>
  <ul>
    <li v-for="todo in shown" :key="todo.id">
      <input type="checkbox" v-model="todo.done">
      <span :class="{ done: todo.done }">{{ todo.text }}</span>
    </li>
  </ul>
  <p v-if="first">First: {{ first.text }}, {{ first.done ? 'done' : 'to do' }}</p>
  <button @click="renameFirst">Rename first</button>
  <button @click="hideDone = !hideDone">{{ hideDone ? 'Show all' : 'Hide done' }}</button>
</template>
