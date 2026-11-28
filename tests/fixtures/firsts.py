from vue import reactive, ref, watch_sync_effect


def woken_by_first(read):
    """How often a ref that holds a list a view is in is read, once another
    reader has read that view for the first time: what changes nothing."""
    inner = reactive([5])
    held = ref([inner, 1])
    runs = [0]

    def whole():
        runs[0] += 1
        held.value

    stop = watch_sync_effect(whole)
    other = watch_sync_effect(lambda: read(inner))
    stop()
    other()
    return runs[0]


def whole_reads():
    return [woken_by_first(repr), woken_by_first(lambda inner: inner == [5])]
