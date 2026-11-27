from vue import ref, computed

lines = ref([])
total = computed(lambda: sum(line["price"] for line in lines.value))
summary = computed(lambda: f"{len(lines.value)} item(s), €{total.value}" if lines.value else "empty cart")


def add(name, price):
    lines.value.append({"name": name, "price": price})


def empty():
    lines.value.clear()
