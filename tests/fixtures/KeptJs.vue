<script setup>
import { ref } from 'vue'

const props = defineProps({ label: { type: String, default: '' }, start: { type: Number, default: 0 } })
const count = ref(props.start)
</script>

<template><button class="kept" @click="count += 1">{{ label }}{{ count }}</button></template>
