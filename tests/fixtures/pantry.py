from vue import ref, computed

__all__ = ["items", "count", "add", "total"]

items = ref([])
count = computed(lambda: len(items.value))
helper = "not handed to JavaScript"


def add(name, price):
    items.value.append({"name": name, "price": price})


def total():
    return sum(one["price"] for one in items.value)
