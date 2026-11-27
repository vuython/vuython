<script setup lang="py">
from browser import window

posted = window.Date.new(window.Date.now() - 59000).toISOString()


class Label:
    text = "draft"


def publish():
    Label.text = "published"
</script>

<template>
  <p>{{ from_now(posted, "en") }}</p>
  <p>{{ Label.text }}</p>
  <button @click="publish">publish</button>
</template>
