<script setup lang="py">
calls = []


def produce():
    calls.append(1)
    return ["pear"] if len(calls) == 1 else []
</script>

<template>
<section>{% for row in produce() %}<span>{{ row }}</span>{% else %}<em>empty</em>{% endfor %}</section>
</template>
