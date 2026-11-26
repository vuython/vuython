<script setup>
import { ref, reactive } from 'vue'

const text = ref('Edit me')
const checked = ref(true)
const names = ref(['Jack'])
const picked = ref('One')
const many = ref(['A'])
const amount = ref(1)
const row = reactive({ label: 'x' })
</script>

<template>
  <input class="text" v-model="text"><p>{{ text }}</p>
  <input type="checkbox" class="checked" v-model="checked"><p>{{ checked ? 'yes' : 'no' }}</p>
  <input type="checkbox" value="Jack" v-model="names">
  <input type="checkbox" value="John" v-model="names">
  <p>{{ names.join(', ') }} ({{ names.length }})</p>
  <input type="radio" value="One" v-model="picked">
  <input type="radio" value="Two" v-model="picked">
  <p>{{ picked }}</p>
  <select v-model="many" multiple><option>A</option><option>B</option></select>
  <p>{{ many.join(', ') }}</p>
  <input type="number" class="amount" v-model.number="amount"><p>{{ amount * 2 }}</p>
  <input class="label" v-model="row.label"><p>{{ row.label.toUpperCase() }}</p>
</template>
