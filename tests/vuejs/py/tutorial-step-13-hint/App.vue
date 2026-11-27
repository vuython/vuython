<script setup lang="py">
from vue import ref
import ChildComp

child_msg = ref("No child msg yet")
</script>

<template>
  <ChildComp @response="child_msg = $event" />
  <p>{{ child_msg }}</p>
</template>
