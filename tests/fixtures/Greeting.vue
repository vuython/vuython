<script setup lang="py">
define_props({
    "name": {"type": str, "default": "world"},
    "count": {"type": int, "default": 1, "validator": lambda n: n > 0},
    "tags": {"type": list, "default": []},
    "loud": bool,
})
</script>

<template>
  <p :class="{'loud': loud}">Hello {{ name }} x{{ count }}, {{ len(tags) }} tags, {{ 'loud' if loud else 'quiet' }}</p>
</template>
