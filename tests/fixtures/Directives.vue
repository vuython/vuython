<script setup lang="py">
from vue import ref
import Items
import Panel

attribute_name = ref("title")
event_name = ref("click")
slot_name = ref("footer")
count = ref(0)


def swap():
    attribute_name.value = "data-note"
    event_name.value = "dblclick"
    slot_name.value = "item"


def add():
    count.value += 1


listeners = {"click": add}
attributes = {"title": "bound", "data-kind": "plain"}
listed = {"items": [{"id": 2, "name": "fig"}]}
shown = Panel
told = ref("")


def tell(event):
    told.value = event.type


many = {"click": [add, tell]}
picked = ref("")


def pick(event):
    picked.value += event.type


handlers = {"pick": pick}
boxes = [{"go": pick}]
items = [{"id": 3, "name": "kiwi"}]
title = ref("plain")
data_kind = ref("short")


def renote():
    title.value = "changed"
    data_kind.value = "long"
</script>

<template>
  <button class="target" :[attribute_name]="'hello'" @[event_name]="add">{{ count }}</button>
  <button class="swap" @click="swap">swap</button>
  <button class="listened" v-on="listeners">{{ count }}</button>
  <button class="many" v-on="many">{{ told }}</button>
  <button class="indexed" @click="handlers['pick']">{{ picked }}</button>
  <button class="nested" @click="boxes[0]['go']">{{ picked }}</button>
  <Items :items></Items>
  <span class="short" :title :data-kind>{{ title }}</span>
  <button class="renote" @click="renote">renote</button>
  <span v-bind="attributes">bound</span>
  <Items v-bind="listed"></Items>
  <component :is="Panel"></component>
  <component :is="shown if count < 2 else 'em'">or</component>
  <Items :items="[{'id': 1, 'name': 'pear'}]">
    <template #[slot_name]="slotted"><i>{{ sorted(slotted) }}</i></template>
  </Items>
</template>
