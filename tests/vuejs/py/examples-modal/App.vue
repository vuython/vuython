<script setup lang="py">
from vue import ref
import Modal

show_modal = ref(False)
</script>

<template>
  <button id="show-modal" @click="show_modal = True">Show Modal</button>

  <Teleport to="body">
    <modal :show="show_modal" @close="show_modal = False">
      <template #header>
        <h3>Custom Header</h3>
      </template>
    </modal>
  </Teleport>
</template>
