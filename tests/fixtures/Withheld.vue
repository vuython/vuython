<script setup lang="py">
from vue import ref


def make():
    return ref("pear")


field = make()
original = field
runs = ref(0)
seen = ref("")


class Opened:
    def __enter__(self):
        return "apple"

    def __exit__(self, *_):
        return False


class Swallowing(Opened):
    def __exit__(self, *_):
        return True


class Capture:
    def __init__(self, value):
        self.value = value

    def __enter__(self):
        seen.value += f"{self.value};"
        return self

    def __exit__(self, *_):
        return False


class Refusing:
    def __init__(self, value):
        self.value = value

    def __enter__(self):
        raise ValueError(self.value)

    def __exit__(self, *_):
        return False
</script>

<template>
    <p>{{ field }}:{{ original }}:{{ runs }}:{{ seen }}</p>
    <button class="open" @click="with Opened() as field: runs += 1">Open</button>
    <button class="twice" @click="with Opened() as field, Capture(field): runs += 1">Twice</button>
    <button class="unwound" @click="with Swallowing() as field, Refusing(field): runs += 1">Unwound</button>
    <button
        class="block"
        @click="with Opened() as field, Capture(field):
    runs += 1
    seen += 'block'"
    >
        Block
    </button>
    <button
        class="commented"
        @click="with (Opened() as field,  # one: two
      Capture(field)):
    runs += 1"
    >
        Commented
    </button>
    <button
        class="looped"
        @click="for field in (
    ['apple']  # one: two
):
    runs += 1"
    >
        Looped
    </button>
</template>
