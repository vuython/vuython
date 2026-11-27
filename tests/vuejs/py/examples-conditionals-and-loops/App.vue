<script setup lang="py">
from vue import ref

show = ref(True)
list = ref([1, 2, 3])
</script>

<template>
  <button @click="show = not show">Toggle List</button>
  <button @click="list.append(len(list) + 1)">Push Number</button>
  <button @click="list.pop()">Pop Number</button>
  <button @click="list.reverse()">Reverse List</button>
  {% if show and list %}<ul>
    {% for item in list %}<li>{{ item }}</li>{% endfor %}
  </ul>
  {% elif list %}<p>List is not empty, but hidden.</p>
  {% else %}<p>List is empty.</p>{% endif %}
</template>
