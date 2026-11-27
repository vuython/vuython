<script setup lang="py">
from vue import ref

count = ref(0)
</script>

<template>
  <button>Count is: {{ count }}</button>
</template>
