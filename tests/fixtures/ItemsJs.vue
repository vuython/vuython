<script setup>
import { ref } from 'vue'

defineProps({ items: Array })
const picked = ref(null)
</script>

<template>
  <ul>
    <li v-for="(item, index) in items" :key="item.id" @click="picked = item">
      <slot name="item" :item="item" :index="index" :picked="item === picked">{{ item.name }}</slot>
    </li>
  </ul>
  <slot name="footer" :count="items.length" :last="items.length ? items[items.length - 1] : null"></slot>
</template>
