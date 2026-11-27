<script setup lang="py">
from vue import use_model

props = define_props(["title"])
define_emits(["update:title"])
title = use_model(props, "title")
</script>

<template>
  <input class="title" v-model="title">
</template>
