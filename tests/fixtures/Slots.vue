<script setup lang="py">
from vue import ref
import Items

fruits = ref([{"id": 1, "name": "apple"}, {"id": 2, "name": "pear"}])
suffix = ref("!")


def more():
    fruits.value.append({"id": len(fruits.value) + 1, "name": f"fig {len(fruits.value)}"})
</script>

<template>
  <Items :items="fruits">
    <template #item="{ item, index, picked }">
      <b :class="{'picked': picked}">{{ index }}: {{ item["name"].upper() }}{{ suffix }}</b>
    </template>
    <template #footer="footer">
      <p>{{ footer.count }} fruits, last {{ footer.last["name"] if footer.last else "none" }}</p>
    </template>
  </Items>
  <Items :items="fruits">
    <template #item="{ item: { name }, index: at = 0, ...rest }">
      <i>{{ at }}-{{ name }}-{{ sorted(rest) }}</i>
    </template>
  </Items>
  <button class="more" @click="more">more</button>
  <button class="louder" @click="suffix += '!'">louder</button>
</template>
