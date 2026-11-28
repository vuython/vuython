from vue import ref, watch

count = ref(0)
seen = []


def observe():
    seen.append("track")


def observe_event(event):
    seen.append("effect" if event.effect else "none")


def told():
    seen.append("trigger")


watch(count, lambda: None, on_track=observe, on_trigger=told, flush="sync")
watch(count, lambda: None, on_track=observe_event)


def bump():
    count.value += 1


def report():
    return list(seen)
