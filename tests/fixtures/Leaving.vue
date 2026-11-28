<script setup lang="py">
from vue import on_unmounted

props = define_props({"label": str, "record": callable})


def removed():
    props.record(props.label)


on_unmounted(removed)
</script>

<template><i>mounted</i></template>
