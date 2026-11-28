<script setup lang="py">
from vue import ref, on_mounted
import Panel as default

new = ref(None)
case = ref("")
shown = default


def seen():
    case.value = new.value.tagName


on_mounted(seen)
</script>

<template>
  <component :is="shown"></component>
  <p ref="new">{{ case }}</p>
</template>
