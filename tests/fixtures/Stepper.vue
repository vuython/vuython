<script setup lang="py">
from vue import ref

title = define_model()
count = define_model("count", type=int, default=0)
word = define_model("word", default="pear", get=lambda value: value.upper(), set=lambda value: value * 2)
prefix = ref(">")
label = define_model(
    "label",
    default="pear",
    get=lambda value: prefix.value + value,
    set=lambda value: value.removeprefix(prefix.value),
)
</script>

<template>
  <button @click="count += 1">{{ title }}: {{ count }}</button>
  <input v-model="title">
  <input v-model="word">
  <button @click="prefix = '*'">{{ label }}</button>
  <input v-model="label">
</template>
