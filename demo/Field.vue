<script setup lang="py">
value = define_model()
</script>

<template>
  <div class="row">
    <input v-model="value" placeholder="type here" aria-label="type here">
    <button @click="value = ''">clear</button>
  </div>
</template>
