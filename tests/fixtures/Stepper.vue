<script setup lang="py">
title = define_model()
count = define_model("count", type=int, default=0)
</script>

<template>
  <button @click="count += 1">{{ title }}: {{ count }}</button>
  <input v-model="title">
</template>
