<script setup lang="py">
from browser import window
from vue import ref, on_mounted
import Node

tree = ref({"name": "root", "children": [{"name": "a"}, {"name": "b", "children": [{"name": "c"}]}]})
log = ref([])
heading = ref(None)
mounts = 0


def mounted():
    global mounts
    mounts += 1
    heading.value.textContent = f"mounted {mounts}"


on_mounted(mounted)
</script>

<template>
  <h1 ref="heading">tree</h1>
  <ul><Node :model="tree" :depth-level="0" @grown="log.append($event)"></Node></ul>
  <p>{{ ' / '.join(log) }}</p>
</template>
