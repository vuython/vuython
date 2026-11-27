<script setup lang="py">
import Cart
from cart import add

catalog = [("lentils", 3), ("rice", 2)]
</script>

<template>
  <div class="row">
    {% for name, price in catalog %}
      <button :key="name" @click="add(name, price)">{{ name }}, €{{ price }}</button>
    {% endfor %}
  </div>
  <Cart />
</template>
