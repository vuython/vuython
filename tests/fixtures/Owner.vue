<script setup lang="py">
from vue import reactive
from shared import rows

view = reactive(rows)
</script>

<template><p>{{ len(view) }}</p></template>
