<script setup lang="py">
from vue import ref

c = ref(0)
f = ref(32)


def set_c(e):
    v = float(e.target.value)
    c.value = v
    f.value = v * (9 / 5) + 32


def set_f(e):
    v = float(e.target.value)
    f.value = v
    c.value = (v - 32) * (5 / 9)
</script>

<template>
  <input type="number" :value="c" @change="set_c"> Celsius =
  <input type="number" :value="f" @change="set_f"> Fahrenheit
</template>
