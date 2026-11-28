<script setup lang="py">
from vue import ref, computed

props = define_props({"model": dict, "depth_level": int})
emit = define_emits(["grown"])

is_open = ref(False)
is_folder = computed(lambda: bool(props.model.get("children")))


def grow():
    if not is_folder.value:
        props.model["children"] = []
    props.model["children"].append({"name": f"new {props.depth_level}"})
    is_open.value = True
    emit("grown", props.model["name"])
</script>

<template>
  <li>
    <span class="name" @click="is_open = not is_open">{{ model["name"] }}{{ ' +' if is_folder else '' }}</span>
    <button class="grow" @click="grow">grow</button>
    <i class="declared">{{ 'depth_level' in props }} {{ js.Reflect.has(props, 'depth_level') }}</i>
    {% if is_folder and is_open %}<ul>
      {% for child in model['children'] %}<Node :model="child" :depth-level="depth_level + 1" @grown="$emit('grown', $event)"></Node>{% endfor %}
    </ul>{% endif %}
  </li>
</template>
