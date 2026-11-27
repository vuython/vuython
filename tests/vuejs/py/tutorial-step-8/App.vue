<script setup lang="py">
from vue import ref

next_id = 0


def new_id():
    global next_id
    next_id += 1
    return next_id - 1


new_todo = ref("")
hide_completed = ref(False)
todos = ref([
    {"id": new_id(), "text": "Learn HTML", "done": True},
    {"id": new_id(), "text": "Learn JavaScript", "done": True},
    {"id": new_id(), "text": "Learn Vue", "done": False},
])


def add_todo():
    todos.value.append({"id": new_id(), "text": new_todo.value, "done": False})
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
      <input type="checkbox" v-model="todo['done']">
      <span :class="{'done': todo['done']}">{{ todo["text"] }}</span>
      <button @click="remove_todo(todo)">X</button>
    </li>{% endfor %}
  </ul>
  <button @click="hide_completed = not hide_completed">
    {{ 'Show all' if hide_completed else 'Hide completed' }}
  </button>
</template>

<style>
.done {
  text-decoration: line-through;
}
</style>
