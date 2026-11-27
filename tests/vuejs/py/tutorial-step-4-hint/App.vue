<script setup lang="py">
from vue import ref

count = ref(0)


def increment():
    count.value += 1
</script>

<template>
  <button @click="increment">Count is: {{ count }}</button>
</template>
