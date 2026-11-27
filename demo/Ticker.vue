<script setup lang="py">
from browser import window
from vue import ref, watch_effect

step = ref(400)
ticks = ref(0)


def bump():
    ticks.value += 1


def every(on_cleanup):
    handle = window.setInterval(bump, step.value)
    on_cleanup(lambda: window.clearInterval(handle))


watch_effect(every)
</script>

<template>
  <p class="result">{{ ticks }} ticks every {{ step }} ms</p>
  <div class="row">
    <button @click="step //= 2" :disabled="step < 50">faster</button>
    <button @click="step *= 2">slower</button>
  </div>
</template>
