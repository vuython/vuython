<script setup lang="py">
from vue import ref
import ChildComp

msg = ref("from parent")
</script>

<template>
  <ChildComp>Message: {{ msg }}</ChildComp>
</template>
