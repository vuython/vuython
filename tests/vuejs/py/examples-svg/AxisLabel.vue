<script setup lang="py">
from vue import computed
from util import value_to_point

props = define_props({"stat": dict, "index": int, "total": int})

point = computed(lambda: value_to_point(float(props.stat["value"]) + 10, props.index, props.total))
</script>

<template>
  <text :x="point['x']" :y="point['y']">{{ stat["label"] }}</text>
</template>
