<script setup lang="py">
from store import cells
import Cell

cols = [chr(65 + i) for i in range(len(cells))]
</script>

<template>
  <table>
    <thead>
      <tr>
        <th></th>
        {% for c in cols %}<th>{{ c }}</th>{% endfor %}
      </tr>
    </thead>
    <tbody>
      {% for i in range(len(cells[0])) %}<tr>
        <th>{{ i }}</th>
        {% for j, c in enumerate(cols) %}<td>
          <Cell :r="i" :c="j"></Cell>
        </td>{% endfor %}
      </tr>{% endfor %}
    </tbody>
  </table>
</template>

<style>
body {
  margin: 0;
}

table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
}

th {
  background-color: #eee;
}

tr:first-of-type th {
  width: 100px;
}

tr:first-of-type th:first-of-type {
  width: 25px;
}

td {
  border: 1px solid #ccc;
  height: 1.5em;
  overflow: hidden;
}
</style>
