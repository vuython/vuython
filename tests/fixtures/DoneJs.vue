<script setup>
const emit = defineEmits(['done'])
</script>

<template><button class="done" @click="emit('done', 'pear', 'extra')">Done</button></template>
