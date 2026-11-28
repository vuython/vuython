<script setup lang="py">
from vue import ref as stamp_ref


def ref():
    return "pear"


label = ref()
stamp = stamp_ref(0)
</script>

<template>
  <output>{{ label }}:{{ stamp }}</output>
  <button @click="label = 'apple'; stamp += 1">Change</button>
</template>
