<script setup>
import { ref, computed } from 'vue'

const count = ref(0)
const doubled = computed(() => count.value * 2)
const items = ref(['tea'])

function add() {
  items.value.push(`cup ${items.value.length}`)
}
</script>

<template>
  <button class="up" @click="count += 1">{{ count }} × 2 = {{ doubled }}</button>
  <button class="add" @click="add">add</button>
  <p v-if="count > 2">big</p>
  <p v-else>small</p>
  <ul>
    <li v-for="(item, index) in items" :key="item" :class="{ first: index == 0 }">{{ index }}: {{ item.toUpperCase() }}</li>
  </ul>
</template>
