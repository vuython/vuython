<script setup>
import { ref, computed, watch, watchEffect, nextTick } from 'vue'

const query = ref('')
const words = ref(['apple', 'banana', 'cherry'])
const shown = computed(() => words.value.filter((w) => w.includes(query.value)))
const seen = ref([])
const loaded = ref('waiting')

watch(query, (now, before) => seen.value.push(`${before}>${now}`))
watch(words, (now) => seen.value.push(`deep ${now.length}`), { deep: true })

watchEffect(async () => {
  const count = words.value.length
  await nextTick()
  loaded.value = `loaded ${count}`
})

const cleaned = ref(0)

watchEffect((onCleanup) => {
  words.value.length
  onCleanup(() => cleaned.value++)
})
</script>

<template>
  <input class="query" v-model="query">
  <ul><li v-for="(word, at) in shown" :key="word" :class="{ odd: at % 2 }" :style="{ color: at == 0 ? 'red' : 'blue' }">{{ at }}. {{ word }}</li></ul>
  <button class="add" @click="words.push(`kiwi ${words.length}`)">add</button>
  <button class="clear" @click="() => seen.splice(0)">clear</button>
  <p v-if="!shown.length">none</p>
  <p v-else-if="shown.length == 1">one</p>
  <p v-else>many</p>
  <p>{{ seen.join(' | ') }}</p>
  <p>{{ loaded }}</p>
  <p>{{ cleaned }}</p>
</template>
