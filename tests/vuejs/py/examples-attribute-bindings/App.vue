<script setup lang="py">
from vue import ref

message = ref("Hello World!")
is_red = ref(True)
color = ref("green")


def toggle_red():
    is_red.value = not is_red.value


def toggle_color():
    color.value = "blue" if color.value == "green" else "green"
</script>

<template>
  <p>
    <span :title="message">
      Hover your mouse over me for a few seconds to see my dynamically bound title!
    </span>
  </p>
  <p :class="{'red': is_red}" @click="toggle_red">
    This should be red... but click me to toggle it.
  </p>
  <p :style="{'color': color}" @click="toggle_color">
    This should be green, and should toggle between green and blue on click.
  </p>
</template>

<style>
.red {
  color: red;
}
</style>
