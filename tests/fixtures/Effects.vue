<script setup lang="py">
from vue import ref, computed, watch, watch_effect, next_tick

__js__ = {"vue": ["nextTick as js_next_tick"]}

query = ref("")
words = ref(["apple", "banana", "cherry"])
shown = computed(lambda: [w for w in words.value if query.value in w])
seen = ref([])
loaded = ref("waiting")


watch(query, lambda now, before: seen.value.append(f"{before}>{now}"))
watch(words, lambda now, before: seen.value.append(f"deep {len(now)}"), deep=True)


async def load():
    count = len(words.value)
    await js_next_tick()
    loaded.value = f"loaded {count}"


watch_effect(load)

cleaned = ref(0)


def clean():
    cleaned.value += 1


def counted(on_cleanup):
    len(words.value)
    on_cleanup(clean)


watch_effect(counted)
</script>

<template>
  <input class="query" v-model="query">
  <ul>{% for at, word in enumerate(shown) %}<li :key="word" :class="{'odd': at % 2}" :style="{'color': 'red' if at == 0 else 'blue'}">{{ at }}. {{ word }}</li>{% endfor %}</ul>
  <button class="add" @click="words.append(f'kiwi {len(words)}')">add</button>
  <button class="clear" @click="lambda: seen.clear()">clear</button>
  {% if not shown %}<p>none</p>
  {% elif len(shown) == 1 %}<p>one</p>
  {% else %}<p>many</p>{% endif %}
  <p>{{ ' | '.join(seen) }}</p>
  <p>{{ loaded }}</p>
  <p>{{ cleaned }}</p>
</template>
