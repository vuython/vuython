<script setup lang="py">
from vue import ref, reactive, computed, watch

names = reactive(["Emil, Hans", "Mustermann, Max", "Tisch, Roman"])
selected = ref("")
prefix = ref("")
first = ref("")
last = ref("")

filtered_names = computed(lambda: [n for n in names if n.lower().startswith(prefix.value.lower())])


def on_selected(name):
    parts = name.split(", ")
    last.value = parts[0]
    first.value = parts[1] if len(parts) > 1 else ""


watch(selected, on_selected)


def has_valid_input():
    return first.value.strip() and last.value.strip()


def create():
    if has_valid_input():
        full_name = f"{last.value}, {first.value}"
        if full_name not in names:
            names.append(full_name)
            first.value = last.value = ""


def update():
    if has_valid_input() and selected.value:
        i = names.index(selected.value)
        names[i] = selected.value = f"{last.value}, {first.value}"


def remove():
    if selected.value:
        del names[names.index(selected.value)]
        selected.value = first.value = last.value = ""
</script>

<template>
  <div><input v-model="prefix" placeholder="Filter prefix"></div>

  <select size="5" v-model="selected">
    {% for name in filtered_names %}<option :key="name">{{ name }}</option>{% endfor %}
  </select>

  <label>Name: <input v-model="first"></label>
  <label>Surname: <input v-model="last"></label>

  <div class="buttons">
    <button @click="create">Create</button>
    <button @click="update">Update</button>
    <button @click="remove">Delete</button>
  </div>
</template>

<style>
* {
  font-size: inherit;
}

input {
  display: block;
  margin-bottom: 10px;
}

select {
  float: left;
  margin: 0 1em 1em 0;
  width: 14em;
}

.buttons {
  clear: both;
}

button + button {
  margin-left: 5px;
}
</style>
