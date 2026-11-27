<script setup lang="py">
from vue import ref

next_id = 0


def new_id():
    global next_id
    next_id += 1
    return next_id - 1


new_todo = ref("")
todos = ref([
    {"id": new_id(), "text": "Learn HTML"},
    {"id": new_id(), "text": "Learn JavaScript"},
    {"id": new_id(), "text": "Learn Vue"},
])


def add_todo():
    todos.value.append({"id": new_id(), "text": new_todo.value})
    new_todo.value = ""


def remove_todo(todo):
    todos.value = [t for t in todos.value if t is not todo]
</script>

<template>
  <form @submit.prevent="add_todo">
    <input v-model="new_todo" required placeholder="new todo">
    <button>Add Todo</button>
  </form>
  <ul>
    {% for todo in todos %}<li :key="todo['id']">
      {{ todo["text"] }}
      <button @click="remove_todo(todo)">X</button>
    </li>{% endfor %}
  </ul>
</template>
