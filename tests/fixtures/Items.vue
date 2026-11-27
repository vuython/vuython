<script setup lang="py">
from vue import ref

props = define_props({"items": list})
picked = ref(None)
</script>

<template>
  <ul>
    {% for index, item in enumerate(items) %}<li :key="item['id']" @click="picked = item">
      <slot name="item" :item="item" :index="index" :picked="item is picked">{{ item["name"] }}</slot>
    </li>{% endfor %}
  </ul>
  <slot name="footer" :count="len(items)" :last="items[-1] if items else None"></slot>
</template>
