<script setup lang="py">
from vue import on_updated, reactive, ref, watch
from shared import rows, updates

view = reactive(rows)
synced = ref(0)
queued = ref(0)


def sync():
    synced.value += 1


def queue():
    queued.value += 1


watch(view, sync, deep=False, flush="sync")
watch(view, queue, deep=False)
on_updated(lambda: updates.append(len(view)))
</script>

<template><p>{{ len(view) }} {{ synced }} {{ queued }}</p></template>
