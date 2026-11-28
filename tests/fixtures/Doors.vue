<script setup lang="py">
from vue import provide, inject, on_mounted
import DoorsJs

emit = define_emits(["done"])
given = inject("given", "fallback")
provide("nothing", None)
define_expose({"nothing": None, "given_is_none": given is None})
on_mounted(lambda: emit("done", None))
</script>

<template><DoorsJs /></template>
