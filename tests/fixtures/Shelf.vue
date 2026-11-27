<script setup lang="py">
from vue import ref

books = ref([
    {"title": "Dune", "year": 1965, "read": True},
    {"title": "Hyperion", "year": 1989, "read": False},
])
query = ref("")
if len(books.value) > 5:
    note = "a long shelf"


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
        {{ loop.index }}/{{ loop.length }} {{ slugify(book.title) }} ({{ book.year }})
        <input type="checkbox" v-model="book.read">
      </li>
    {% else %}
      <li class="none">No book.</li>
    {% endfor %}
  </ul>
  {% for i, book in enumerate(books) %}<b>{{ i }}:{{ shout(book.title) }}</b>{% endfor %}
  <ol>{% for i, book in enumerate(books) %}<li class="{{ loop.cycle('odd', 'even') }} {{ 'first' if loop.first else '' }} {{ 'last' if loop.last else '' }}">{{ loop.index0 }}={{ i }} {{ loop.revindex }} {{ loop.revindex0 }} {{ loop.previtem[1].title if loop.previtem else '-' }} {{ loop.nextitem[1].title if loop.nextitem else '-' }}{% for part in book.title.split('o') %}<i>{{ loop.index }}</i>{% endfor %}</li>{% endfor %}</ol>
  {% if len(books) > 2 %}<p>many</p>{% elif books %}<p>some</p>{% else %}<p>none</p>{% endif %}
  <p>{% raw %}{{ not a value }}{% endraw %}</p>
  <p class="note">[{{ note }}]</p>
  <button @click="books[0].year -= 1; books[1].year += 10">older</button>
  <button @click="books[0].title, books[1].title = books[1].title, books[0].title">swap</button>
  <button @click="books[0].read = books[1].read = True">read</button>
  <button @click="add">add</button>
</template>
