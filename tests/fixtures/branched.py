compact = True

if compact:
    def label():
        return "compact"
else:
    def label():
        return "expanded"

for size in ["small", "large"]:
    largest = size

try:
    found = "kept"
except KeyError:
    found = None
