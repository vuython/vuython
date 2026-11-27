<script setup lang="py">
from vue import ref
import ChildComp

greeting = ref("Hello from parent")
</script>

<template>
  <ChildComp :msg="greeting" />
</template>
