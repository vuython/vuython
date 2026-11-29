from vue import is_reactive, is_readonly, reactive, readonly, ref, to_raw


class Box:
    def __init__(self):
        self.n = 1
        self.held = ref(5)
        self.rows = [1]

    def __len__(self):
        return 7

    def __str__(self):
        return "box"


def viewed():
    """A view of an instance and of a set, as Vue's proxy of an object and of
    a Set: named as what it follows, the same at each call, what it holds as
    an item is, a ref an attribute holds read and written through; a set's
    operators the set's, NotImplemented too."""
    box = Box()
    view = reactive(box)
    out = [type(view).__name__, is_reactive(view), to_raw(view) is box, reactive(box) is view, view != box, view == view, view.held, len(view), str(view), is_reactive(view.rows)]
    view.held = 6
    out.append(box.held.value)
    tags = reactive({1, 2})
    out += [type(tags).__name__, tags | {3} == {1, 2, 3}, tags.__or__(1) is NotImplemented, {3} | tags == {1, 2, 3}]
    tags |= {4}
    out.append(sorted(to_raw(tags)))
    try:
        tags |= [5]
    except TypeError as error:
        out.append(str(error))
    return out + [is_readonly(readonly(tags)), is_readonly(readonly(box).rows)]
