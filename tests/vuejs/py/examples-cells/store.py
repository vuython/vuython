from browser import window
from vue import reactive

COLS = 5
ROWS = 20

cells = reactive([["" for _ in range(ROWS)] for _ in range(COLS)])


def cell_reference(text, at):
    """`A12` at `at` in `text`: its column, row and length, or None."""
    letter = text[at]
    digits = ""
    while at + 1 + len(digits) < len(text) and text[at + 1 + len(digits)].isdigit() and len(digits) < 2:
        digits += text[at + 1 + len(digits)]
    if "A" <= letter <= "Z" and digits:
        return ord(letter) - 65, int(digits), 1 + len(digits)
    return None


def eval_cell(exp):
    if not exp.startswith("="):
        return exp
    source = exp[1:]
    parts = []
    at = 0
    while at < len(source):
        found = cell_reference(source, at)
        if found:
            c, r, length = found
            parts.append(f"get({c},{r})")
            at += length
        else:
            parts.append(source[at])
            at += 1
    try:
        return window.Function.new("get", "return " + "".join(parts))(get_cell_value)
    except Exception as e:
        return f"#ERROR {e}"


def get_cell_value(c, r):
    val = eval_cell(cells[c][r])
    num = window.Number(val)
    return num if window.Number.isFinite(num) else val
