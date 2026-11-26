<script setup lang="py">
from vue import ref, reactive

text = ref("Edit me")
checked = ref(True)
names = ref(["Jack"])
picked = ref("One")
many = ref(["A"])
amount = ref(1)
row = reactive({"label": "x"})
</script>

<template>
  <input class="text" v-model="text"><p>{{ text }}</p>
  <input type="checkbox" class="checked" v-model="checked"><p>{{ 'yes' if checked else 'no' }}</p>
  <input type="checkbox" value="Jack" v-model="names">
  <input type="checkbox" value="John" v-model="names">
  <p>{{ ', '.join(names) }} ({{ len(names) }})</p>
  <input type="radio" value="One" v-model="picked">
  <input type="radio" value="Two" v-model="picked">
  <p>{{ picked }}</p>
  <select v-model="many" multiple><option>A</option><option>B</option></select>
  <p>{{ ', '.join(many) }}</p>
  <input type="number" class="amount" v-model.number="amount"><p>{{ amount * 2 }}</p>
  <input class="label" v-model="row['label']"><p>{{ row["label"].upper() }}</p>
</template>
