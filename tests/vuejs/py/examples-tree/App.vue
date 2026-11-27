<script setup lang="py">
from vue import ref
import TreeItem

tree_data = ref({
    "name": "My Tree",
    "children": [
        {"name": "hello"},
        {"name": "world"},
        {
            "name": "child folder",
            "children": [
                {"name": "child folder", "children": [{"name": "hello"}, {"name": "world"}]},
                {"name": "hello"},
                {"name": "world"},
                {"name": "child folder", "children": [{"name": "hello"}, {"name": "world"}]},
            ],
        },
    ],
})
</script>

<template>
  <ul>
    <TreeItem class="item" :model="tree_data"></TreeItem>
  </ul>
</template>

<style>
.item {
  cursor: pointer;
  line-height: 1.5;
}
.bold {
  font-weight: bold;
}</style>
