<script setup lang="py">
from vue import reactive, readonly, ref

rows = [ref("pear"), (ref("fig"),)]
state = reactive({"label": ref("kiwi"), "rows": [ref("lime")]})
frozen = readonly({"n": ref(1)})
nested = ref([ref("plum")])
looped = [ref("date")]
looped.append(looped)
ring = [1]
ring.append(ring)
</script>

<template><p>{{ rows }} {{ state }} {{ frozen }} {{ nested }} {{ looped }} {{ ring }}</p></template>
