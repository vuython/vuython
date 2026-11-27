<script setup lang="py">
from javascript import Math
from vue import ref

__js__ = {"lodash-es": ["shuffle as lodash_shuffle"]}


def initial_items():
    return [1, 2, 3, 4, 5]


items = ref(initial_items())
next_id = len(items.value) + 1


def insert():
    global next_id
    i = Math.round(Math.random() * len(items.value))
    items.value.insert(i, next_id)
    next_id += 1


def reset():
    global next_id
    items.value = initial_items()
    next_id = len(items.value) + 1


def shuffle():
    items.value = lodash_shuffle(items.value)


def remove(item):
    if item in items.value:
        items.value.remove(item)
</script>

<template>
  <button @click="insert">Insert at random index</button>
  <button @click="reset">Reset</button>
  <button @click="shuffle">Shuffle</button>

  <TransitionGroup tag="ul" name="fade" class="container">
    {% for item in items %}<li class="item" :key="item">
      {{ item }}
      <button @click="remove(item)">x</button>
    </li>{% endfor %}
  </TransitionGroup>
</template>

<style>
.container {
  position: relative;
  padding: 0;
  list-style-type: none;
}

.item {
  width: 100%;
  height: 30px;
  background-color: #f3f3f3;
  border: 1px solid #666;
  box-sizing: border-box;
}

/* 1. declare transition */
.fade-move,
.fade-enter-active,
.fade-leave-active {
  transition: all 0.5s cubic-bezier(0.55, 0, 0.1, 1);
}

/* 2. declare enter from and leave to state */
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scaleY(0.01) translate(30px, 0);
}

/* 3. ensure leaving items are taken out of layout flow so that moving
      animations can be calculated correctly. */
.fade-leave-active {
  position: absolute;
}
</style>
