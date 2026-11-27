<script setup lang="py">
define_props({"todo": dict})
</script>

<template>
  <li>{{ todo["text"] }}</li>
</template>
