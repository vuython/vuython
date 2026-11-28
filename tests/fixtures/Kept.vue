<script setup lang="py">
from vue import ref

count = ref(0)
</script>

<template><button class="kept" @click="count += 1">{{ count }}</button></template>
