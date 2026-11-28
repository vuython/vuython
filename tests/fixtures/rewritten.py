from vue import reactive, watch_sync_effect


def rewritten():
    """What an effect that writes what it reads reads, written again after."""
    rows = reactive([1])
    seen = []

    def follow():
        seen.append(len(rows))
        if len(rows) == 1:
            rows.append(2)

    stop = watch_sync_effect(follow)
    rows.append(3)
    stop()
    return seen
