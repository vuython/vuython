<script setup lang="py">
from vue import ref, inspect

count = ref(0)
items = ref(["a"])
inspect(count, items)
</script>

<template>
  <button @click="count += 1">Add</button>
  <button @click="items.append('b')">Append</button>
</template>
