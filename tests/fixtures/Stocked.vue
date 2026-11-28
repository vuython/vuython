<script setup lang="py">
from vue import reactive
from stock import store

view = reactive(store)
</script>

<template><p>{{ view["rows"] }} {{ len(view) }}</p></template>
