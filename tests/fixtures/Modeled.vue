<script setup lang="py">
from vue import use_model

props = define_props(["label"])
define_emits(["update:label"])
label = use_model(props, "label", get=None, set=None)


def change():
    label.value = "apple"
</script>

<template>
    <p>{{ label }}</p>
    <button @click="change">Change</button>
</template>
