<script setup>
const props = defineProps({ item: Object, chosen: Object, keyId: Number })
const emit = defineEmits(['pick'])

function rename() {
  props.item.name += '!'
}
</script>

<template>
  <li :class="{ on: item === chosen }">
    <span class="name" @click="emit('pick', item)">{{ item.name }}</span>
    same
    <button @click="rename">rename</button>
  </li>
</template>
