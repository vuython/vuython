<script setup lang="py">
from vue import computed
from util import value_to_point
import AxisLabel

props = define_props({"stats": list})


def outline():
    total = len(props.stats)
    corners = [value_to_point(float(stat["value"]), i, total) for i, stat in enumerate(props.stats)]
    return " ".join(f"{p['x']},{p['y']}" for p in corners)


points = computed(outline)
</script>

<template>
  <g>
    <polygon :points="points"></polygon>
    <circle cx="100" cy="100" r="80"></circle>
    {% for index, stat in enumerate(stats) %}<axis-label :stat="stat" :index="index" :total="len(stats)"></axis-label>{% endfor %}
  </g>
</template>
