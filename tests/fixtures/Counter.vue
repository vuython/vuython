<script setup lang="py">
from vue import ref, computed

count = ref(0)
doubled = computed(lambda: count.value * 2)
items = ref(["tea"])


def add():
    items.value.append(f"cup {len(items.value)}")
</script>

<template>
  <button class="up" @click="count += 1">{{ count }} × 2 = {{ doubled }}</button>
  <button class="add" @click="add">add</button>
  <p v-if="count > 2">big</p>
  <p v-else>small</p>
  <ul>
    <li v-for="(item, index) in items" :key="item" :class="{'first': index == 0}">{{ index }}: {{ item.upper() }}</li>
  </ul>
</template>
