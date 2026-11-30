<script setup>
import { computed, ref } from 'vue'

const books = ref([
  { title: 'Dune', year: 1965, read: true },
  { title: 'Hyperion', year: 1989, read: false }
])
const query = ref('')
let note
if (books.value.length > 5) note = 'a long shelf'
const shown = computed(() => books.value.filter((book) => book.title.toLowerCase().includes(query.value.toLowerCase())))

const slugify = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')
const shout = (text) => text.toUpperCase() + '!'

function add() {
  books.value.push({ title: `Book ${books.value.length}`, year: 2000, read: false })
}
</script>

<template>
  <input class="query" v-model="query">
  <!-- the books the query lets through,
     or a line that says there is none -->
  <ul :class="'books ' + (books.length ? 'full' : 'empty')">
    <li v-for="(book, i) in shown" :key="book.title" :class="'book ' + (book.read ? 'read' : 'unread')">
      {{ i + 1 }}/{{ shown.length }} {{ slugify(book.title) }} ({{ book.year }})
      <input type="checkbox" v-model="book.read">
    </li>
    <li v-if="!shown.length" class="none">No book.</li>
  </ul>
  <b v-for="(book, i) in books">{{ i }}:{{ shout(book.title) }}</b>
  <ol><li v-for="(book, i) in books" :class="(i % 2 ? 'even' : 'odd') + ' ' + (i === 0 ? 'first' : '') + ' ' + (i === books.length - 1 ? 'last' : '')">{{ i }}={{ i }} {{ books.length - i }} {{ books.length - i - 1 }} {{ i > 0 ? books[i - 1].title : '-' }} {{ i < books.length - 1 ? books[i + 1].title : '-' }}<i v-for="(part, j) in book.title.split('o')">{{ j + 1 }}</i></li></ol>
  <p v-if="books.length > 2">many</p><p v-else-if="books.length">some</p><p v-else>none</p>
  <p v-pre>{{ not a value }}</p>
  <p class="note">[{{ note }}]</p>
  <button @click="books[0].year -= 1; books[1].year += 10">older</button>
  <button @click="[books[0].title, books[1].title] = [books[1].title, books[0].title]">swap</button>
  <button @click="books[0].read = books[1].read = true">read</button>
  <button @click="add">add</button>
</template>
