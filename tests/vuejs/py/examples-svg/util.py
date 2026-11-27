from javascript import Math


def value_to_point(value, index, total):
    x = 0
    y = -value * 0.8
    angle = Math.PI * 2 / total * index
    cos = Math.cos(angle)
    sin = Math.sin(angle)
    return {"x": x * cos - y * sin + 100, "y": x * sin + y * cos + 100}
