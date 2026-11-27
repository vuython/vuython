<script setup lang="py">
from vue import ref
import Card

stock = [{"id": 7, "name": "salt"}, {"id": 8, "name": "pepper"}]
ticked = ref([])
choice = ref("a")
</script>

<template>
  <Card title="shopping">
    <template #row="{ item, rank }">
      <b class="label">{{ rank }}: {{ item.name.upper() }}</b>
    </template>
    <p class="default">{{ len(stock) }} in stock</p>
  </Card>
  <div class="row">
    <label><input type="checkbox" value="rice" v-model="ticked"> rice</label>
    <label><input type="checkbox" value="salt" v-model="ticked"> salt</label>
    <button @click="ticked.append('pepper')">add pepper</button>
  </div>
  <p>ticked <code class="ticked">{{ ticked }}</code></p>
  <div class="row">
    <label><input type="radio" value="a" v-model="choice"> a</label>
    <label><input type="radio" value="b" v-model="choice"> b</label>
  </div>
  <p>picked <code class="choice">{{ choice }}</code></p>
</template>
