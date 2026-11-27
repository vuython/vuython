<script setup lang="py">
from vue import ref, computed

notes = ref([12, 15, 8])
entry = ref("")
average = computed(lambda: round(sum(notes.value) / len(notes.value), 1) if notes.value else 0)


def add():
    notes.value.append(int(entry.value))
    entry.value = ""


def remove(at):
    del notes.value[at]
</script>

<template>
  <form class="row" @submit.prevent="add">
    <input v-model="entry" type="number" placeholder="a grade" aria-label="a grade">
    <button :disabled="entry == ''">add</button>
  </form>
  <ul class="chips">
    {% for at, note in enumerate(notes) %}
      <li :key="at">{{ note }} <button @click="remove(at)" aria-label="remove">x</button></li>
    {% endfor %}
  </ul>
  {% if notes %}
    <p class="result">average: {{ average }}</p>
  {% else %}
    <p class="result">no grades</p>
  {% endif %}
</template>
