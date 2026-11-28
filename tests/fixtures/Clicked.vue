<script setup lang="py">
from vue import reactive, ref
from shared import basket

view = reactive(basket)
seen = ref("unread")


def read():
    seen.value = str(len(view))
</script>

<template><button @click="read">{{ seen }}</button></template>
