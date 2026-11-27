<script setup lang="py">
from browser import window
from vue import ref, computed, on_unmounted

duration = ref(15 * 1000)
elapsed = ref(0)

last_time = None
handle = None


def update(timestamp=None):
    global handle
    elapsed.value = window.performance.now() - last_time
    if elapsed.value >= duration.value:
        window.cancelAnimationFrame(handle)
    else:
        handle = window.requestAnimationFrame(update)


def reset():
    global last_time
    elapsed.value = 0
    last_time = window.performance.now()
    update()


progress_rate = computed(lambda: min(elapsed.value / duration.value, 1))

reset()

on_unmounted(lambda: window.cancelAnimationFrame(handle))
</script>

<template>
  <label>Elapsed Time: <progress :value="progress_rate"></progress></label>

  <div>{{ f"{elapsed / 1000:.1f}" }}s</div>

  <div>
    Duration: <input type="range" v-model.number="duration" min="1" max="30000">
    {{ f"{duration / 1000:.1f}" }}s
  </div>

  <button @click="reset">Reset</button>
</template>

<style>
.elapsed-container {
  width: 300px;
}

.elapsed-bar {
  background-color: red;
  height: 10px;
}
</style>
