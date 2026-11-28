<script setup lang="py">
title = define_model()
count = define_model("count", type=int, default=0)
word = define_model("word", default="pear", get=lambda value: value.upper(), set=lambda value: value * 2)
</script>

<template>
  <button @click="count += 1">{{ title }}: {{ count }}</button>
  <input v-model="title">
  <input v-model="word">
</template>
