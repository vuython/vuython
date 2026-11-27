<script setup>
import { computed, ref } from 'vue'

const books = ref([
  { title: 'Dune', year: 1965, read: true },
  { title: 'Hyperion', year: 1989, read: false }
])
const query = ref('')
const shown = computed(() => books.value.filter((book) => book.title.toLowerCase().includes(query.value.toLowerCase())))

const slugify = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')
const shout = (text) => text.toUpperCase() + '!'

function add() {
  books.value.push({ title: `Book ${books.value.length}`, year: 2000, read: false })
}
</script>

<template>
  <input class="query" v-model="query">
  <ul :class="'books ' + (books.length ? 'full' : 'empty')">
    <li v-for="book in shown" :key="book.title" :class="'book ' + (book.read ? 'read' : 'unread')">
      {{ slugify(book.title) }} ({{ book.year }})
      <input type="checkbox" v-model="book.read">
    </li>
    <li v-if="!shown.length" class="none">No book.</li>
  </ul>
  <b v-for="(book, i) in books">{{ i }}:{{ shout(book.title) }}</b>
  <p v-if="books.length > 2">many</p><p v-else-if="books.length">some</p><p v-else>none</p>
  <p v-pre>{{ not a value }}</p>
  <button @click="add">add</button>
</template>
