<script setup lang="py">
from vue import ref

props = define_props({"items": list})
picked = ref(None)
</script>

<template>
  <ul>
    <li v-for="(item, index) in items" :key="item['id']" @click="picked = item">
      <slot name="item" :item="item" :index="index" :picked="item is picked">{{ item["name"] }}</slot>
    </li>
  </ul>
  <slot name="footer" :count="len(items)" :last="items[-1] if items else None"></slot>
</template>
