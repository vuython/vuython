<script setup lang="py">
from vue import ref, computed

props = define_props({"model": dict})

is_open = ref(False)
is_folder = computed(lambda: bool(props.model.get("children")))


def toggle():
    is_open.value = not is_open.value


def change_type():
    if not is_folder.value:
        props.model["children"] = []
        add_child()
        is_open.value = True


def add_child():
    props.model["children"].append({"name": "new stuff"})
</script>

<template>
  <li>
    <div :class="{'bold': is_folder}" @click="toggle" @dblclick="change_type">
      {{ model["name"] }}
      {% if is_folder %}<span>[{{ '-' if is_open else '+' }}]</span>{% endif %}
    </div>
    {% if is_folder %}<ul v-show="is_open">
      {% for child in model['children'] %}<TreeItem class="item" :model="child"></TreeItem>{% endfor %}
      <li class="add" @click="add_child">+</li>
    </ul>{% endif %}
  </li>
</template>
