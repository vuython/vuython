<script setup lang="py">
from vue import ref

text = ref("Edit me")
checked = ref(True)
checked_names = ref(["Jack"])
picked = ref("One")
selected = ref("A")
multi_selected = ref(["A"])
</script>

<template>
  <h2>Text Input</h2>
  <input v-model="text">
  <p>{{ text }}</p>

  <h2>Checkbox</h2>
  <input type="checkbox" id="checkbox" v-model="checked">
  <label for="checkbox">Checked: {{ checked }}</label>

  <h2>Multi Checkbox</h2>
  <input type="checkbox" id="jack" value="Jack" v-model="checked_names">
  <label for="jack">Jack</label>
  <input type="checkbox" id="john" value="John" v-model="checked_names">
  <label for="john">John</label>
  <input type="checkbox" id="mike" value="Mike" v-model="checked_names">
  <label for="mike">Mike</label>
  <p>Checked names: {{ checked_names }}</p>

  <h2>Radio</h2>
  <input type="radio" id="one" value="One" v-model="picked">
  <label for="one">One</label>
  <br>
  <input type="radio" id="two" value="Two" v-model="picked">
  <label for="two">Two</label>
  <p>Picked: {{ picked }}</p>

  <h2>Select</h2>
  <select v-model="selected">
    <option disabled value="">Please select one</option>
    <option>A</option>
    <option>B</option>
    <option>C</option>
  </select>
  <p>Selected: {{ selected }}</p>

  <h2>Multi Select</h2>
  <select v-model="multi_selected" multiple style="width:100px">
    <option>A</option>
    <option>B</option>
    <option>C</option>
  </select>
  <p>Selected: {{ multi_selected }}</p>
</template>
