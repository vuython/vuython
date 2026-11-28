<script setup lang="py">
from vue import ref, reactive, inspect

count = ref(0)
items = ref(["a"])
state = reactive({"label": "pear"})
inspect(count, items)
inspect(state)
</script>

<template>
  <button @click="count += 1">Add</button>
  <button @click="items.append('b')">Append</button>
  <button @click="state['label'] = 'apple'">Relabel</button>
</template>
