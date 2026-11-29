<script setup lang="py">
from vue import ref

text = """a
b"""
shown = f"""c
{text}"""
seen = ref("")
</script>

<template>
    <p>{{ repr(text) }} {{ repr(shown) }} {{ repr(seen) }}</p>
    <button
        @click="seen = '''d
e'''"
    >
        Go
    </button>
</template>
