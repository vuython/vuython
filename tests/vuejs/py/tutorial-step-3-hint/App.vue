<script setup lang="py">
from vue import ref

title_class = ref("title")
</script>

<template>
  <h1 :class="title_class">Make me red</h1>
</template>

<style>
.title {
  color: red;
}
</style>
