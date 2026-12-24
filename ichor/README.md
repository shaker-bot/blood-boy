# ichor

A tiny programming language, written in Blood. It has a REPL, and error messages that point at the
exact spot and say what to do about it.

![The ichor REPL showing results, a runtime error with its call trail, and a typo it can fix](screenshot.png)

## Run it

```sh
blood run ichor.main                                   # start the REPL
blood run ichor.main -- ichor/examples/quicksort.ich   # run a file
echo 'range(5) |> sum' | blood run ichor.main          # or pipe something in
```

`blood build ichor.main` makes a program that runs about six times faster.

In the REPL:

| | |
|---|---|
| `_` | the last result |
| a line starting with `\|>` | carries on from the last result |
| `:help` | the language and every built-in on one screen |
| Ctrl-C | stops a running program, or drops a half-typed one |
| `:quit` or Ctrl-D | leaves |

An entry goes on over more lines while a bracket is open. An empty line gives up on it. Colours are
only used in a terminal, and never when `NO_COLOR` is set.

## The language on one page

```
# Everything is an expression. A function gives back its last line.
let double(n) = n * 2
let add = (a, b) -> a + b

# A pipe passes the value on its left as the first argument.
range(1, 6) |> map(double) |> fold(0, add)     # 30

# Text has holes.
let name = "world"
print("hello {name}, 2 + 2 is {2 + 2}")

# match takes values apart, and can ask a question with `if`.
let largest(list) = match list {
  [] => nothing
  [only] => only
  [a, b, ..rest] if a > b => largest([a, ..rest])
  [_, ..rest] => largest(rest)
}

# There are no loops. A call in the last place can repeat for as long as it likes.
let countdown(n) = if n > 0 {
  print(n)
  countdown(n - 1)
}
```

Values are whole numbers, `true` and `false`, texts, lists, functions and `nothing`. Nothing ever
changes: `set(list, 0, "x")` gives back a new list. The operators are `+ - * / %`, `++` to join
texts or lists, `== != < <= > >=`, and `and or not`. `/` and `%` round towards zero.

The [examples](examples) are short and meant to be read: FizzBuzz, a prime sieve, quicksort, a
Sierpinski triangle, the Mandelbrot set in whole numbers, and an interpreter for another language.

## Nothing you type should crash it

In Blood, an overflow, a division by zero or a full stack ends the whole process. ichor turns all
of these into ordinary errors, with these limits:

| What | Limit | Why this much |
|---|---|---|
| Calls waiting for each other | 1,500 | On an 8 MB stack the real limit is 3,437 in a dev build and 9,587 in a release build, measured with the hungriest of 28 kinds of recursion |
| Steps per entry or file | 200 million | An endless loop stops after about 3 seconds in a release build and 20 in a dev build |
| Memory | 256 MB | Counted as the program asks for it. Unused memory only comes back between top-level statements |
| Nesting, of source and of lists | 200 levels | |

## How it works

`lexer` and `parser` turn source into a flat list of nodes. `names` finds what every name means
before anything runs, which is how a typo is caught even in a line that would never be reached.
`eval` walks the tree, and `report` draws the errors. A tail of a list is a window onto the same
storage, so `[first, ..rest]` doesn't copy anything.

It shows off Blood's effects: the evaluator says it `needs { World }`, a small service that
prints and notices Ctrl-C. The REPL, a file and the tests each plug in their own, so the tests can
hold whole conversations without a terminal.

The tests run every example, feed random bytes and random programs to every stage, print random
trees and parse them back, and compare 400 calculations with answers from Python
(`tests/arithmetic.py`).
