<script setup lang="py">
from vue import ref

books = ref([
    {"title": "Dune", "year": 1965, "read": True},
    {"title": "Hyperion", "year": 1989, "read": False},
])
query = ref("")


def shout(text):
    return text.upper() + "!"


def add():
    books.value.append({"title": f"Book {len(books.value)}", "year": 2000, "read": False})
</script>

<template>
  <input class="query" v-model="query">
  {# the books the query lets through,
     or a line that says there is none #}
  <ul class="books {{ 'full' if books else 'empty' }}">
    {% for book in books if query.lower() in book.title.lower() %}
      <li :key="book.title" class="book {{ 'read' if book.read else 'unread' }}">
        {{ slugify(book.title) }} ({{ book.year }})
        <input type="checkbox" v-model="book.read">
      </li>
    {% else %}
      <li class="none">No book.</li>
    {% endfor %}
  </ul>
  {% for i, book in enumerate(books) %}<b>{{ i }}:{{ shout(book.title) }}</b>{% endfor %}
  {% if len(books) > 2 %}<p>many</p>{% elif books %}<p>some</p>{% else %}<p>none</p>{% endif %}
  <p>{% raw %}{{ not a value }}{% endraw %}</p>
  <button @click="add">add</button>
</template>
