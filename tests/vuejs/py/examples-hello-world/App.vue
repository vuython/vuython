<script setup lang="py">
from vue import ref

message = ref("Hello World!")
</script>

<template>
  <h1>{{ message }}</h1>
</template>
