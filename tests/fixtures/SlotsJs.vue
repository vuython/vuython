<script setup>
import { ref } from 'vue'
import ItemsJs from './ItemsJs.vue'

const fruits = ref([{ id: 1, name: 'apple' }, { id: 2, name: 'pear' }])
const suffix = ref('!')

function more() {
  fruits.value.push({ id: fruits.value.length + 1, name: `fig ${fruits.value.length}` })
}
</script>

<template>
  <ItemsJs :items="fruits">
    <template #item="{ item, index, picked }">
      <b :class="{ picked: picked }">{{ index }}: {{ item.name.toUpperCase() }}{{ suffix }}</b>
    </template>
    <template #footer="footer">
      <p>{{ footer.count }} fruits, last {{ footer.last ? footer.last.name : 'none' }}</p>
    </template>
  </ItemsJs>
  <ItemsJs :items="fruits">
    <template #item="{ item: { name }, index: at = 0, ...rest }">
      <i>{{ at }}-{{ name }}-{{ "['" + Object.keys(rest).sort().join("', '") + "']" }}</i>
    </template>
  </ItemsJs>
  <button class="more" @click="more">more</button>
  <button class="louder" @click="suffix += '!'">louder</button>
</template>
