<script setup lang="py">
from javascript import Math
from vue import ref, reactive

history = reactive([[]])
index = ref(0)
circles = ref([])
selected = ref(None)
adjusting = ref(False)


def clone(circles):
    return [dict(c) for c in circles]


def push():
    index.value += 1
    del history[index.value:]
    history.append(clone(circles.value))


def on_click(event):
    x, y = event.clientX, event.clientY
    if adjusting.value:
        adjusting.value = False
        selected.value = None
        push()
        return
    selected.value = next(
        (c for c in reversed(circles.value) if Math.sqrt((c["cx"] - x) ** 2 + (c["cy"] - y) ** 2) <= c["r"]),
        None,
    )
    if selected.value is None:
        circles.value.append({"cx": x, "cy": y, "r": 50})
        push()


def adjust(circle):
    selected.value = circle
    adjusting.value = True


def undo():
    index.value -= 1
    circles.value = clone(history[index.value])


def redo():
    index.value += 1
    circles.value = clone(history[index.value])
</script>

<template>
  <svg @click="on_click">
    <foreignObject x="0" y="40%" width="100%" height="200">
      <p class="tip">
        Click on the canvas to draw a circle. Click on a circle to select it.
        Right-click on the canvas to adjust the radius of the selected circle.
      </p>
    </foreignObject>
    {% for circle in circles %}<circle

      :cx="circle['cx']"
      :cy="circle['cy']"
      :r="circle['r']"
      :fill="'#ccc' if circle is selected else '#fff'"
      @click="selected = circle"
      @contextmenu.prevent="adjust(circle)"
    ></circle>{% endfor %}
  </svg>

  <div class="controls">
    <button @click="undo" :disabled="index <= 0">Undo</button>
    <button @click="redo" :disabled="index >= len(history) - 1">Redo</button>
  </div>

  {% if adjusting %}<div class="dialog" @click.stop>
    <p>Adjust radius of circle at ({{ selected['cx'] }}, {{ selected['cy'] }})</p>
    <input type="range" v-model="selected['r']" min="1" max="300">
  </div>{% endif %}
</template>

<style>
body {
  margin: 0;
  overflow: hidden;
}

svg {
  width: 100vw;
  height: 100vh;
  background-color: #eee;
}

circle {
  stroke: #000;
}

.controls {
  position: fixed;
  top: 10px;
  left: 0;
  right: 0;
  text-align: center;
}

.controls button + button {
  margin-left: 6px;
}

.dialog {
  position: fixed;
  top: calc(50% - 50px);
  left: calc(50% - 175px);
  background: #fff;
  width: 350px;
  height: 100px;
  padding: 5px 20px;
  box-sizing: border-box;
  border-radius: 4px;
  text-align: center;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.25);
}

.dialog input {
  display: block;
  width: 200px;
  margin: 0px auto;
}

.tip {
  text-align: center;
  padding: 0 50px;
  color: #bbb;
}</style>
