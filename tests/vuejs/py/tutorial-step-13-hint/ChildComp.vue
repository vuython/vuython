<script setup lang="py">
emit = define_emits(["response"])

emit("response", "hello from child")
</script>

<template>
  <h2>Child component</h2>
</template>
