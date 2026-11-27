<script setup lang="py">
from vue import ref
import Grid as DemoGrid

search_query = ref("")
grid_columns = ["name", "power"]
grid_data = [
    {"name": "Chuck Norris", "power": float("inf")},
    {"name": "Bruce Lee", "power": 9000},
    {"name": "Jackie Chan", "power": 7000},
    {"name": "Jet Li", "power": 8000},
]
</script>

<template>
  <form id="search">
    Search <input name="query" v-model="search_query">
  </form>
  <DemoGrid :data="grid_data" :columns="grid_columns" :filter-key="search_query"></DemoGrid>
</template>
