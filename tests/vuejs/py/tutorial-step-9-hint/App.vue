<script setup lang="py">
from vue import ref, on_mounted

p_element_ref = ref(None)


def mounted():
    p_element_ref.value.textContent = "mounted!"


on_mounted(mounted)
</script>

<template>
  <p ref="p_element_ref">Hello</p>
</template>
