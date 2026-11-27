<script setup lang="py">
from vue import ref

enabled = ref(False)


def read_color():
    if not enabled.value:
        return "off"
    try:
        import faulty

        return faulty.color
    except ValueError:
        return "fallback"
</script>

<template>
  <p>{{ read_color() }}</p>
  <button @click="enabled = True">enable</button>
</template>
