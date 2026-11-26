<script setup>
import { ref, onMounted } from 'vue'
import NodeJs from './NodeJs.vue'

const tree = ref({ name: 'root', children: [{ name: 'a' }, { name: 'b', children: [{ name: 'c' }] }] })
const log = ref([])
const heading = ref(null)
let mounts = 0

onMounted(() => {
  mounts += 1
  heading.value.textContent = `mounted ${mounts}`
})
</script>

<template>
  <h1 ref="heading">tree</h1>
  <ul><NodeJs :model="tree" :depth-level="0" @grown="log.push($event)"></NodeJs></ul>
  <p>{{ log.join(' / ') }}</p>
</template>
