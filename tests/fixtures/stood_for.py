from browser import window
from vue import reactive


class Label:
    pass


def found_again():
    """What a view of a set or of a list hands, found again in it, as Vue's
    has(), delete(), includes() and indexOf() find the object a proxy stands
    for: an object of JavaScript's and an instance; and in a list, the object
    itself."""
    out = []
    for held in (window.Object.new(), Label()):
        tags = reactive({held})
        handed = next(iter(tags))
        out.append(handed in tags)
        tags.discard(handed)
        out.append(len(tags))
        tags.add(held)
        tags.remove(next(iter(tags)))
        out.append(len(tags))
    held = window.Object.new()
    rows = reactive([held, Label()])
    out += [held in rows, rows.index(held), rows.count(held), rows[1] in rows, rows.index(rows[1])]
    rows.remove(rows[1])
    rows.remove(held)
    return out + [len(rows)]
