<script setup lang="py">
calls = []


def produce():
    calls.append(1)
    return ["pear"] if len(calls) == 1 else []


class Rows:
    def __init__(self):
        self.reads = 0

    def __iter__(self):
        self.reads += 1
        return iter(["pear"] if self.reads == 1 else [])


rows = Rows()
</script>

<template>
<section>{% for row in produce() %}<span>{{ row }}</span>{% else %}<em>empty</em>{% endfor %}</section>
<section>{% for row in rows %}<span>{{ row }}</span>{% else %}<em>empty</em>{% endfor %}</section>
</template>
