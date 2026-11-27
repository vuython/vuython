<script setup lang="py">
from browser import window
from vue import ref, reactive
import PolyGraph

new_label = ref("")
stats = reactive([
    {"label": "A", "value": 100},
    {"label": "B", "value": 100},
    {"label": "C", "value": 100},
    {"label": "D", "value": 100},
    {"label": "E", "value": 100},
    {"label": "F", "value": 100},
])


def add(e):
    e.preventDefault()
    if not new_label.value:
        return
    stats.append({"label": new_label.value, "value": 100})
    new_label.value = ""


def remove(stat):
    if len(stats) > 3:
        del stats[stats.index(stat)]
    else:
        window.alert("Can't delete more!")
</script>

<template>
  <svg width="200" height="200">
    <PolyGraph :stats="stats"></PolyGraph>
  </svg>
  {% for stat in stats %}<div>
    <label>{{ stat["label"] }}</label>
    <input type="range" v-model="stat['value']" min="0" max="100">
    <span>{{ stat["value"] }}</span>
    <button @click="remove(stat)" class="remove">X</button>
  </div>{% endfor %}
  <form id="add">
    <input name="newlabel" v-model="new_label">
    <button @click="add">Add a Stat</button>
  </form>
  <pre id="raw">{{ stats }}</pre>
</template>

<style>
polygon {
  fill: #42b983;
  opacity: 0.75;
}

circle {
  fill: transparent;
  stroke: #999;
}

text {
  font-size: 10px;
  fill: #666;
}

label {
  display: inline-block;
  margin-left: 10px;
  width: 20px;
}

#raw {
  position: absolute;
  top: 0;
  left: 300px;
}
</style>
