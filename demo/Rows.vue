<script setup lang="py">
from vue import ref, computed

rows = ref([{"label": "lentils", "qty": 3}, {"label": "rice", "qty": 1}])
total = computed(lambda: sum(row["qty"] for row in rows.value))
</script>

<template>
  <ul class="lines">
    {% for row in rows %}
      <li :key="row.label">{{ row.label }}: {{ row.qty }} <button @click="row.qty += 1">+</button></li>
    {% endfor %}
  </ul>
  <p class="result">total {{ total }} · {{ len(list(rows[0].items())) }} keys per row</p>
</template>
