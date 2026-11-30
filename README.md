# Vuython

<div align="center">
    <img src="img/vuython-512.png" alt="Vuython" width="178"/>
</div>

**Vue components in Python, for Flask and Django developers.**

```vue
<script setup lang="py">
from vue import ref, computed

todos = ref([{"text": "Learn Vue", "done": True}, {"text": "Learn Python", "done": False}])
left = computed(lambda: len([todo for todo in todos.value if not todo["done"]]))
</script>

<template>
  <ul>
    {% for todo in todos %}
      <li class="{{ 'done' if todo.done else '' }}" @click="todo.done = not todo.done">{{ todo.text }}</li>
    {% endfor %}
  </ul>
  <p>{{ left }} left</p>
</template>
```

A component is a `.vue` whose script and template are Python. The script is
Vue's `<script setup lang="py">`, Vue's API under its Python names; the
template is the one a Django or Flask developer already writes, `{{ }}` and
`{% %}`, with Python in them. Both are compiled to JavaScript at build time, by
[Brython](https://brython.info), and handed to Vue itself: a Vuython component
is a Vue component, which Vue renders, and which sits beside any component of
npm. The browser receives only JavaScript.

## Why

- **The front of a Python server.** Vue is added to a page a server renders,
  a little at a time, and that is how many Django and Flask projects use it.
  The server keeps its pages, its routes and its templates; Vuython writes the
  part of the page that moves in the same language as the rest.
- **A template that is already the right one.** Vue's `{{ }}` are Django's and
  Jinja's; Vuython adds their `{% for %}` and `{% if %}`, so a template reads as
  the server's do, with Vue's attributes for what the page does, `@click`,
  `v-model`, as Alpine.js has taught them.
- **The real Vue.** Its reactivity, its directives, its components, its
  DevTools: nothing is rewritten.
- **Python's values stay Python's.** A list changed in place renders again, a
  float shows as Python writes it, an exception is raised at its line of the
  `.vue`.

## Install

```sh
npm install vuython
```

```js
// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vuython from 'vuython';

export default defineConfig({ plugins: [vuython(), vue()] });
```

The application is mounted as any of Vue's, `createApp(App).mount('#app')`.

A component imports another as Python imports a module, `import TodoItem` for
`TodoItem.vue` beside it. It imports the project's `.py` by their names, beside
it or in a folder of the plugin's `path`, `vuython({ path: ["src/lib"] })`, and
Brython's `browser` and `javascript`. Python's standard library does not ship:
an import of any other module is refused at its line when the site is built.

## With Flask

[`examples/flask`](examples/flask) is a page Flask renders, whose todos a
Python component shows and changes:

```sh
cd examples/flask
npm install && npm run build
pip install flask && flask run
```

Vite builds the components into Flask's `static/` as `main.js`, which the page
loads; `npm run watch` builds them again at each save. The server hands its
data in a script of JSON:

```html
<div id="todos"></div>
<script id="todos-data" type="application/json">{{ todos|tojson }}</script>
<script type="module" src="{{ url_for('static', filename='main.js') }}"></script>
```

which the component reads as Python's values, `None` for `null`, and sends a
change back:

```python
from browser import document

todos = ref(from_json(document["todos-data"].text))

def save():
    js.fetch("/todos", {"method": "POST", "headers": {"Content-Type": "application/json"}, "body": to_json(todos.value)})
```

## With Django

The same, Django's `json_script` writing the script of JSON, and Vite's
`outDir` the `static/` of an app:

```html
{% load static %}
{% csrf_token %}
<div id="todos"></div>
{{ todos|json_script:"todos-data" }}
<script type="module" src="{% static 'main.js' %}"></script>
```

A `fetch` that posts carries the token `{% csrf_token %}` writes, in an
`X-CSRFToken` header:

```python
token = document.select_one("[name=csrfmiddlewaretoken]").value
js.fetch("/todos", {"method": "POST", "headers": {"Content-Type": "application/json", "X-CSRFToken": token}, "body": to_json(todos.value)})
```

The `{{ }}` of a `.vue` never meet Django's: Vite has compiled them before
Django renders the page.

## Demo

[`demo/`](demo) is a page of Python components: a prop, a list changed in
place, the dot that finds a key, Jinja's loop, a model, a shared module, a
context, slots, the filters and an effect. It is online at
<https://vuython.github.io/vuython/>, deployed from `main` once the tests pass.
Locally, `npm run dev` serves it at `http://localhost:5195/demo/`.

## Script

```python
from vue import ref, computed, watch, on_mounted

props = define_props({"title": {"type": str, "default": "Todo"}, "items": list})
emit = define_emits(["done"])
count = ref(0)
doubled = computed(lambda: count.value * 2)
watch(count, lambda now: print(now))
```

The script runs once per instance, as Vue runs a `<script setup>`. Vue's
composition API is there under its Python names, `ref`, `computed`, `reactive`,
`watch` and `watch_effect` with all their options as keywords, the lifecycle
hooks, `provide` and `inject`, `next_tick`, `use_id`, `use_template_ref`,
`custom_ref`, `effect_scope` and the rest, each of its reference; a callback is
handed what Vue hands it, as much as it takes.

| Python | Vue |
|---|---|
| `define_props({"count": {"type": int, "default": 1, "validator": positive}})` | `defineProps`; the type checked by `isinstance`, the default made for each instance |
| `define_props(["title", "items"])` | `defineProps` of names |
| `define_emits(["done"])`, `emit("done", item)` | `defineEmits` |
| `title = define_model()`, `count = define_model("count", default=0)` | `defineModel`, its options as keywords |
| `define_expose({"toggle": toggle})` | `defineExpose` |
| `v_focus = {"mounted": lambda el: el.focus()}` | a directive of the script, `v-focus` |
| `inspect(count, items)` | logs them as Python writes them, again at each change, in development |

A prop is read in snake_case, `props.filter_key`, for Vue's `filterKey`.

## Template

The template is Jinja's forms with Python in them, read by
[JinjaScript](https://github.com/vuython/jinjascript), the Jinja templates for
JavaScript frameworks, and written in Vue's.

| You write | Vue receives |
|---|---|
| `{{ value }}` | Python's text: `True`, `1.0`, `[1, 2]`; nothing for `None` |
| `{% for item in items %}…{% endfor %}` | `v-for`; `{% for i, item in enumerate(items) %}` unpacks |
| `{% for item in items if item.ok %}` | the items that pass |
| `loop.index`, `loop.first`, `loop.last`, `loop.cycle("odd", "even")` | Jinja's `loop`, with its `index0`, `revindex`, `revindex0`, `length`, `previtem` and `nextitem` |
| `{% for … %}…{% else %}…{% endfor %}` | the `else` shown when the loop walks nothing |
| `{% if … %}…{% elif … %}…{% else %}…{% endif %}` | `v-if`, `v-else-if`, `v-else` |
| `class="row {{ status }}"` | the attribute's text |
| `{# … #}` | nothing |
| `{% raw %}…{% endraw %}` | its text as it is |
| `pep.title` | the attribute, or the key of a dict |
| `@click="count += 1"` | a handler of Python statements, a ref written through `.value` |
| `v-model="todo.done"`, `:items="items"`, `#item="{ item }"` | Vue's own |

What the page does is Vue's: its events, `v-model`, `v-show`, `:key`, slots,
`<Transition>`, `ref`. `v-for`, `v-if` and `v-pre` are written as above, and
`{% set %}`, `{% include %}`, `{% extends %}` and the other tags that compose a
page on a server are refused, with what to write instead; so are a `recursive`
loop and its `loop.depth`, a tree being a component that renders itself, and
`loop.changed()`, which `loop.previtem` writes without remembering.

A filter is a Python function, called: `{{ slugify(title) }}`. Every
component has [Brylters](https://github.com/svelthon/brylters)'s, `date`,
`from_now`, `slugify`, `strip_tags`, `urlencode`, `to_json` and `from_json`,
unless it binds the name itself; `from_now` shows the time again as it passes.

## A value changed in place

```python
items = ref(["apple"])

def add():
    items.value.append("pear")  # renders again
```

A ref, a computed and a prop follow the Python value they hold, and anything
inside it: `items.value.append(x)`, `todo["done"] = True`, `point.x += 1` render
again what read them. A prop is the parent's own object, which `is` and `id()`
know again in the child. `reactive()` of a list or a dict follows each
container apart, so a change of one row wakes its readers and not every reader
of the whole.

## JavaScript

A component or a module names the JavaScript it imports with `__js__`:

```python
__js__ = {"lodash-es": ["shuffle"]}
```

`js` is JavaScript's globals: `js.setInterval(tick, 1000)`. JavaScript imports
a `.py` by the names its `__all__` declares, its top-level names otherwise.
`None` is JavaScript's `undefined`, and `javascript.NULL` its `null`. An
`async def` awaits JavaScript's promises on Brython's loop.

## What is not done yet

- **Speed.** On a page of a thousand rows, a keystroke takes about three times
  as long as with Vue in JavaScript, and removing a row about six times.
- **`{% set %}`**: refused for now, as Vue's template sets no name either; a
  name the template needs is a `computed` of the script.

## Licence

Copyright (C) 2026 Florent Gallaire <fgallaire@gmail.com>

Vuython is MIT, the licence of Vue and of the tooling around it. See
`LICENSE`.

Bryntime, Brycomp, Bryvend and Brylters, which Vuython depends on, are
BSD-3-Clause, the same licence as Brython.
