<script setup>
import { ref, computed } from 'vue'

const props = defineProps({ model: Object, depthLevel: Number })
const emit = defineEmits(['grown'])

const isOpen = ref(false)
const isFolder = computed(() => Boolean(props.model.children && props.model.children.length))

function grow() {
  if (!isFolder.value) props.model.children = []
  props.model.children.push({ name: `new ${props.depthLevel}` })
  isOpen.value = true
  emit('grown', props.model.name)
}
</script>

<template>
  <li>
    <span class="name" @click="isOpen = !isOpen">{{ model.name }}{{ isFolder ? ' +' : '' }}</span>
    <button class="grow" @click="grow">grow</button>
    <i class="declared">{{ 'depthLevel' in props ? 'True' : 'False' }} {{ 'depthLevel' in props ? 'True' : 'False' }}</i>
    <ul v-if="isFolder && isOpen">
      <NodeJs v-for="child in model.children" :model="child" :depth-level="depthLevel + 1" @grown="$emit('grown', $event)"></NodeJs>
    </ul>
  </li>
</template>
