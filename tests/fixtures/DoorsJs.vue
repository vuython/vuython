<script setup>
import { inject } from 'vue'

const injected = inject('nothing', 'fallback')
</script>

<template><i>{{ injected === undefined ? 'undefined' : typeof injected }}</i></template>
