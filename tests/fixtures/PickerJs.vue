<script setup>
import { ref } from 'vue'
import ChoiceJs from './ChoiceJs.vue'

const items = ref([{ name: 'ink' }, { name: 'pen' }])
const chosen = ref(null)
</script>

<template>
  <ul>
    <ChoiceJs v-for="(item, i) in items" :item="item" :chosen="chosen" :key-id="i" @pick="chosen = $event"></ChoiceJs>
  </ul>
  <p>{{ chosen ? chosen.name : 'none' }}, {{ items.includes(chosen) ? 'found' : 'not found' }}</p>
</template>
