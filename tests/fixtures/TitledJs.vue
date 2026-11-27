<script setup>
import { useModel } from 'vue'

const props = defineProps(['title'])
defineEmits(['update:title'])
const title = useModel(props, 'title')
</script>

<template>
  <input class="title" v-model="title">
</template>
