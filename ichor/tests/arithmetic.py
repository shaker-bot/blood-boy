"""Writes random expressions and what they come to, worked out here with 64-bit rules.

usage: python3 arithmetic.py COUNT SEED > arithmetic.txt

Each line is `expression => result`, where the result is a value, `overflow` or `zero`.
"""
import random
import sys

SMALLEST, BIGGEST = -(2**63), 2**63 - 1
LEVELS = {"or": 1, "and": 2, "==": 4, "!=": 4, "<": 4, "<=": 4, ">": 4, ">=": 4, "+": 6, "-": 6, "*": 7, "/": 7, "%": 7}


class Stop(Exception):
    pass


def fits(n):
    if not SMALLEST <= n <= BIGGEST:
        raise Stop("overflow")
    return n


def number():
    kind = random.random()
    if kind < 0.6:
        return random.randint(-12, 12)
    if kind < 0.8:
        return random.randint(-10**6, 10**6)
    if kind < 0.9:
        return random.randint(SMALLEST, BIGGEST)
    return random.choice([SMALLEST, SMALLEST + 1, BIGGEST, BIGGEST - 1, 2**32, 2**31, 3037000500, -1, 0])


def numeric(depth):
    if depth == 0 or random.random() < 0.15:
        return ("number", number())
    if random.random() < 0.12:
        return ("negate", numeric(depth - 1))
    return (random.choice("++--***/%"), numeric(depth - 1), numeric(depth - 1))


def truth(depth):
    if depth == 0 or random.random() < 0.1:
        return ("truth", random.random() < 0.5)
    kind = random.random()
    if kind < 0.5:
        return (random.choice(["==", "!=", "<", "<=", ">", ">="]), numeric(depth - 1), numeric(depth - 1))
    if kind < 0.65:
        return ("not", truth(depth - 1))
    return (random.choice(["and", "or"]), truth(depth - 1), truth(depth - 1))


def value(tree):
    kind = tree[0]
    if kind in ("number", "truth"):
        return tree[1]
    if kind == "negate":
        return fits(-value(tree[1]))
    if kind == "not":
        return not value(tree[1])
    if kind == "and":
        return value(tree[1]) and value(tree[2])
    if kind == "or":
        return value(tree[1]) or value(tree[2])
    a, b = value(tree[1]), value(tree[2])
    if kind in "/%":
        if b == 0:
            raise Stop("zero")
        # Python rounds down. 64-bit machines round towards zero.
        whole = abs(a) // abs(b) * (1 if (a < 0) == (b < 0) else -1)
        return fits(whole) if kind == "/" else a - whole * b
    return {
        "+": lambda: fits(a + b), "-": lambda: fits(a - b), "*": lambda: fits(a * b),
        "==": lambda: a == b, "!=": lambda: a != b, "<": lambda: a < b,
        "<=": lambda: a <= b, ">": lambda: a > b, ">=": lambda: a >= b,
    }[kind]()


def source(tree, least=0):
    """The tree as text, now and then with parentheses it doesn't need."""
    kind = tree[0]
    if kind == "number":
        text, level = str(tree[1]), 8 if tree[1] < 0 else 9
    elif kind == "truth":
        text, level = str(tree[1]).lower(), 9
    elif kind == "negate":
        text, level = "-" + source(tree[1], 10 if tree[1][0] == "number" else 8), 8
    elif kind == "not":
        text, level = "not " + source(tree[1], 3), 3
    else:
        level = LEVELS[kind]
        gap = " " if level < 4 or random.random() < 0.8 else ""
        # Comparisons don't chain.
        text = source(tree[1], level + (level == 4)) + gap + kind + gap + source(tree[2], level + 1)
    return f"({text})" if level < least or random.random() < 0.05 else text


def main():
    count, seed = int(sys.argv[1]), int(sys.argv[2])
    random.seed(seed)
    for _ in range(count):
        tree = numeric(random.randint(1, 5)) if random.random() < 0.7 else truth(random.randint(1, 5))
        try:
            result = str(value(tree)).lower()
        except Stop as stop:
            result = str(stop)
        print(source(tree), "=>", result)


main()
