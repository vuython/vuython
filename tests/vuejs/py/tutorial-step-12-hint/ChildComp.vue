<script setup lang="py">
define_props({"msg": str})
</script>

<template>
  <h2>{{ msg or 'No props passed yet' }}</h2>
</template>
