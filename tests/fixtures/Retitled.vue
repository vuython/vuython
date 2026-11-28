<script setup lang="py">
from vue import ref
from messages import title

seen = 0
stamp = ref(0)


def change():
    global title, seen
    title = "apple"
    seen += 1
    stamp.value += 1
</script>

<template><p>{{ title }}:{{ seen }}:{{ stamp }}</p><button @click="change">Change</button></template>
