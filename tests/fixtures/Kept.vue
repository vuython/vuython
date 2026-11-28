<script setup lang="py">
from vue import ref

props = define_props({"label": {"type": str, "default": ""}, "start": {"type": int, "default": 0}})
count = ref(props.start)
</script>

<template><button class="kept" @click="count += 1">{{ label }}{{ count }}</button></template>
