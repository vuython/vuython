<script setup lang="py">
from vue import ref

clicks = ref(0)


class Box:
    def __enter__(self):
        return "with"

    def __exit__(self, *args):
        return False


a = "assign"
b, (c, *d) = "b", ("c", "d1", "d2")
e = 1
e += 1
f: str = "annotated"
g: str
for h in ["for"]:
    pass
with Box() as i:
    pass
try:
    raise ValueError("except")
except ValueError as j:
    k = str(j)
if clicks.value == 0:
    from pantry import helper as l
if m := "walrus":
    pass
[(n := one) for one in ["comprehension"]]
match ["o", "p1", "p2"]:
    case [o, *p]:
        pass
match {"x": 1, "y": 2}:
    case {"x": 1, **q}:
        pass
s = "deleted"
del s


def t():
    return "def"


class U:
    name = "class"


while True:
    w = "in while"
    break
try:
    x = "in try"
finally:
    pass
if clicks.value > 0:
    y = "never"
</script>

<template>
  <ul>
    <li>{{ a }}</li><li>{{ b }}</li><li>{{ c }}</li><li>{{ d }}</li><li>{{ e }}</li><li>{{ f }}</li><li>{{ g }}</li>
    <li>{{ h }}</li><li>{{ i }}</li><li>{{ j }}</li><li>{{ k }}</li><li>{{ l }}</li><li>{{ m }}</li><li>{{ n }}</li>
    <li>{{ o }}</li><li>{{ p }}</li><li>{{ q }}</li><li>{{ s }}</li><li>{{ t() }}</li><li>{{ U.name }}</li>
    <li>{{ w }}</li><li>{{ x }}</li><li>{{ y }}</li><li>{{ clicks }}</li>
  </ul>
  <button @click="a = 'A'; b = 'B'; c = 'C'; d = 'D'; e = 'E'; f = 'F'; h = 'H'; i = 'I'; k = 'K'; l = 'L'; m = 'M'; n = 'N'; o = 'O'; p = 'P'; q = 'Q'; w = 'W'; x = 'X'; clicks += 1">write</button>
</template>
