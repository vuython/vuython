<script setup lang="py">
define_props({"amount": {"type": (int, str), "validator": lambda value: value != 3}})
</script>

<template>
    <p>{{ amount }}</p>
</template>
