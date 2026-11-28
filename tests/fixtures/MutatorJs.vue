<script setup>
const props = defineProps(['item'])

function change() {
  props.item.label = 'apple'
}
</script>

<template><button class="mutate" @click="change">Mutate</button></template>
