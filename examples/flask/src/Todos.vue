<script setup lang="py">
from browser import document
from vue import ref, computed

todos = ref(from_json(document["todos-data"].text))
left = computed(lambda: len([todo for todo in todos.value if not todo["done"]]))
text = ref("")


def save():
    js.fetch("/todos", {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": to_json(todos.value)})


def add():
    todos.value.append({"text": text.value, "done": False})
    text.value = ""
    save()


def toggle(todo):
    todo["done"] = not todo["done"]
    save()
</script>

<template>
  <ul>
    {% for todo in todos %}
      <li class="{{ 'done' if todo.done else '' }}" @click="toggle(todo)">{{ todo.text }}</li>
    {% endfor %}
  </ul>
  <form @submit.prevent="add()">
    <input v-model="text" placeholder="What to do?">
  </form>
  <p>{{ left }} left</p>
</template>
