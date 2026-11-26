<script setup lang="py">
props = define_props({"item": dict, "chosen": (dict, type(None)), "key_id": int})
emit = define_emits(["pick"])


def rename():
    props.item["name"] += "!"
</script>

<template>
  <li :class="{'on': item is chosen}">
    <span class="name" @click="emit('pick', item)">{{ item["name"] }}</span>
    {{ 'same' if id(item) == key_id else 'another' }}
    <button @click="rename">rename</button>
  </li>
</template>
