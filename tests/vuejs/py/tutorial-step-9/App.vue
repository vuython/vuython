<script setup lang="py">
from vue import ref

p_element_ref = ref(None)
</script>

<template>
  <p ref="p_element_ref">Hello</p>
</template>
