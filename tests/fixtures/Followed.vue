<script setup lang="py">
from vue import computed, reactive, readonly


class Basket:
    def __init__(self):
        self.total = 0
        self.items = []

    def add(self, item):
        self.items.append(item)
        self.total += 1

    @property
    def size(self):
        return len(self.items)


basket = reactive(Basket())
tags = reactive({1, 2})
shown = readonly(basket)
counted = computed(lambda: basket.size)


def plus():
    basket.total += 1


def put():
    basket.add("pear")


def tag():
    tags.add(3)


def refuse():
    shown.total = 99
</script>

<template>
    <p>{{ basket.total }} {{ len(basket.items) }} {{ counted }} {{ len(tags) }} {{ shown.total }}</p>
    <button class="plus" @click="plus">a</button>
    <button class="put" @click="put">b</button>
    <button class="tag" @click="tag">c</button>
    <button class="refuse" @click="refuse">d</button>
</template>
