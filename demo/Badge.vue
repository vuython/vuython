<script setup lang="py">
from vue import inject

color = inject("color", "none")
</script>

<template>
  <p class="badge" :data-color="color">{{ color }}</p>
</template>
