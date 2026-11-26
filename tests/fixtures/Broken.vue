<script setup lang="py">
from vue import ref, watch_effect

count = ref(0)


def boom():
    count.value = 1 / 0


def check():
    if count.value == 2:
        raise ValueError("two")


watch_effect(check)
</script>

<template>
  <p>{{ count }}</p>
  <button class="boom" @click="boom">boom</button>
  <p v-if="count > 0">{{ count.missing }}</p>
  <button class="one" @click="count = 1">one</button>
  <button class="two" @click="count = 2">two</button>
</template>
