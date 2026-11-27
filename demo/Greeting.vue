<script setup lang="py">
from vue import computed

props = define_props({"name": {"type": str, "default": "world"}, "excited": bool})
greeting = computed(lambda: f"Hello {props.name}{'!' if props.excited else '.'}")
</script>

<template>
  <p class="greeting">{{ greeting }}</p>
</template>
