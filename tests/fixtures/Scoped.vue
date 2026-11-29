<script setup lang="py">
from vue import ref


def make():
    return ref("pear")


field = make()
runs = ref(0)
seen = ref("")


def record(value):
    seen.value = value
</script>

<template>
    <p>{{ field }}:{{ runs }}:{{ seen }}</p>
    <button
        class="own"
        @click="def go():
    runs = 5
    field = 'plum'
    for field in ['fig']:
        pass
go()"
    >
        Own
    </button>
    <button
        class="declared"
        @click="def go():
    nonlocal field, runs
    field = 'apple'
    runs += 1
go()"
    >
        Declared
    </button>
    <button class="lambda" @click="record((lambda: (runs := 5))())">Lambda</button>
    <button
        class="defaulted"
        @click="def go(given=(field := 'apple')):
    record(given)
go()"
    >
        Defaulted
    </button>
    <button
        class="excepted"
        @click="try:
    raise ValueError
except ValueError as field:
    field = 'inside'
    record(field)"
    >
        Excepted
    </button>
</template>
