<script setup lang="py">
define_props({"title": {"type": str, "default": "untitled"}})

rows = [{"id": 1, "name": "rice"}, {"id": 2, "name": "lentils"}]
</script>

<template>
  <h3>{{ title }}</h3>
  <ul class="chips">
    {% for row in rows %}
      <li :key="row.id"><slot name="row" :item="row" :rank="row.id">{{ row.name }}</slot></li>
    {% endfor %}
  </ul>
  <slot></slot>
</template>
