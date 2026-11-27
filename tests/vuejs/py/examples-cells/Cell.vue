<script setup lang="py">
from vue import ref
from store import cells, eval_cell

props = define_props({"c": int, "r": int})

editing = ref(False)


def update(e):
    editing.value = False
    cells[props.c][props.r] = e.target.value.strip()
</script>

<template>
  <div class="cell" :title="cells[c][r]" @click="editing = True">
    {% if editing %}<input

      :value="cells[c][r]"
      @change="update"
      @blur="update"
      @vue:mounted="lambda vnode: vnode.el.focus()"
    >
    {% else %}<span>{{ eval_cell(cells[c][r]) }}</span>{% endif %}
  </div>
</template>

<style>
.cell, .cell input {
  height: 1.5em;
  line-height: 1.5;
  font-size: 15px;
}

.cell span {
  padding: 0 6px;
}

.cell input {
  width: 100%;
  box-sizing: border-box;
}</style>
