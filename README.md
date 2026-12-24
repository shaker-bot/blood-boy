# blood-boy

Six small programs written in [Blood](https://github.com/anomalyco/blood), a new programming language that is still
pre-alpha.

| | |
|---|---|
| ![](platelet/screenshot.png) | **[platelet](platelet)**: a falling-sand toy in the browser, compiled to WebAssembly. Open [`platelet/dist/platelet.html`](platelet/dist/platelet.html), no install needed. |
| ![](crypt/screenshot.png) | **[crypt](crypt)**: a terminal dungeon crawler. Blood's model checker proves every floor can be won before you may enter it.<br>`blood run --release crypt.main` |
| ![](artery/screenshot.png) | **[artery](artery)**: a pixel canvas that everyone with the page open paints on together.<br>`blood run artery.main` |
| ![](vitals/screenshot.png) | **[vitals](vitals)**: a terminal system monitor that draws your CPU as a heartbeat. Linux only.<br>`blood run vitals.main` |
| ![](ichor/screenshot.png) | **[ichor](ichor)**: a tiny programming language with a REPL and error messages that help.<br>`blood run ichor.main` |
| [Listen](pulse/preview.ogg) | **[pulse](pulse)**: a synth that turns a text file into music, or makes up a song of its own.<br>`blood run --release pulse.main -- pulse/songs/first.pulse -o out.wav` |

## Running them

You need Blood **0.0.22**. The language changes quickly, so other versions may not work.

Run every command from this folder, not from inside a project. Some tests read files by their path from here.

```sh
blood check      # does everything compile?
blood lint
blood test       # all six test suites
```

Nothing here has been tested on macOS or Windows.

## Examples

### ichor: catch a typo

Save this as `quick.ich`:

```
let average(list) = sum(list) / len(list)

range(1, 6) |> map(n -> n * n) |> average |> print
print("the average is {averge([3, 4, 8])}")
```

`blood run ichor.main -- quick.ich` finds the mistake before anything runs:

```
error: nothing here is called `averge`
  ╭─ quick.ich:4:24
4 │ print("the average is {averge([3, 4, 8])}")
  │                        ^^^^^^ did you mean `average`?
```

Fix the spelling and it prints:

```
11
the average is 5
```

There are longer programs in [`ichor/examples`](ichor/examples), including a Mandelbrot set and an interpreter for
another language.

### pulse: write a beat

Save this as `tiny.pulse`. Each `x` is a hit, each number is a note, and `~` holds it.

```
tempo 120
key   A minor

section groove 4
  chords  i VI III VII
  kick    X...x...
  hat     ..x...x.
  bass    1.1.5.1.
  pad     x~~~~~~~ ~~~~~~~~
```

```sh
blood run pulse.main -- tiny.pulse -o tiny.wav            # eleven seconds of music
blood run pulse.main -- --dream 42                        # or have it write a song for you
blood run --release pulse.main -- --dream 42 -o dream.wav # and render that one
```

The same number always gives the same song.

### crypt: see a proof

`blood run --release crypt.main -- prove 42` prints every floor with its shortest way out. You are `@`, `k` is a key,
`D` a door, `g` a ghoul that chases you, and `>` the stairs.

```
== floor 2: Company
#########
#.......#
###.#>#.#
#.g.#.#.#
#...#.#D#
#.....#.#
###.###.#
#.@..k..#
#########
way out in 16 moves: ..EEEEENNNNNNWWS
111 positions checked
```

The letters are compass directions, and a dot means stand still. So the best start is to wait two turns.
