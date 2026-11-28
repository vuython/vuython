<script setup lang="py">
emit = define_emits(["done"])
</script>

<template><button class="done" @click="emit('done', 'pear', 'extra')">Done</button></template>
