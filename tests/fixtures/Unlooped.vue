<script setup lang="py">
from vue import ref

asked = ref("")
</script>

<template>
  <button class="changed" @click="asked = 'changed'">changed</button>
  <button class="depth" @click="asked = 'depth'">depth</button>
  {% for x in [1] %}
    {% if asked == 'changed' %}{{ loop.changed(x) }}{% elif asked == 'depth' %}{{ loop.depth }}{% endif %}
  {% endfor %}
</template>
