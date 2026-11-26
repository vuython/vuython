<script setup lang="py">
from vue import ref

opened = ref(False)


def toggle():
    opened.value = not opened.value


define_expose({"toggle": toggle, "opened": opened})
</script>

<template>
  <p>{{ 'open' if opened else 'closed' }}</p>
</template>
