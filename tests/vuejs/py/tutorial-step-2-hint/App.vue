<script setup lang="py">
from vue import reactive, ref

counter = reactive({"count": 0})
message = ref("Hello World!")
</script>

<template>
  <h1>{{ message }}</h1>
  <p>Count is: {{ counter["count"] }}</p>
</template>
