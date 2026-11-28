<script setup lang="py">
define_props({
    "name": {"type": str, "default": "pear"},
    "shout": {"type": str, "default": lambda props: props["name"].upper()},
    "first_name": {"type": str, "default": "ada"},
    "greeting": {"type": str, "default": lambda props: "hi " + props["first_name"]},
    "made": {"type": list, "default": list},
    "other": {"type": str, "default": "kiwi", "validator": lambda value, props: value != props["name"]},
    "word": {"type": str, "default": "fig", "validator": str.isalpha},
})
</script>

<template>
  <p class="labelled">{{ name }} {{ shout }} {{ greeting }} {{ len(made) }} {{ other }} {{ word }}</p>
</template>
