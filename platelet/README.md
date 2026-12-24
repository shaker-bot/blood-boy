# platelet

A falling-sand toy that runs in the browser. Paint sand, water, fire, lava, acid, plants and blood
into a glass slide and watch them fall, burn, melt, grow and clot.

![A glass slide with the word platelet written in tubes of blood. The first letter is leaking.](screenshot.png)

Open [`dist/platelet.html`](dist/platelet.html). It is one file, it works straight from disk, and it
never touches the network.

## Playing

Pick a test tube and paint. The empty tubes are for materials nobody hands you. Make one and its
tube fills up.

| Input | What it does |
| --- | --- |
| Drag | Paint. Hold still to keep pouring. Several fingers work at once. |
| Right-drag | Erase |
| `1` to `9`, `0`, `E` | Pick a material or the eraser |
| `[` `]` or the wheel | Brush size |
| `Space`, `.` | Pause, step one tick |
| `-` `=` | Speed |
| `F`, `C` | Turn the world upside down, clear it |

If your device asks for reduced motion, the page starts paused.

## Building

With Blood 0.0.22 on your `PATH`, plus `clang` and `wasm-ld`:

```sh
platelet/build.sh
```

This compiles the simulation to `build/platelet.wasm` and writes `platelet/dist/platelet.html`.
`blood test platelet` runs the tests.

## How it works

The world is a flat slice of four-byte cells: a kind, a clock, a random shade and a mark for "already
moved". Each tick sweeps the rows from the bottom up, tossing a coin for the direction of every row
so nothing drifts sideways. A cell first reacts with one random neighbour, then tries to move. The
same seed always gives the same world.

- `cell.blood`: the materials, their weights and how they flow
- `react.blood`: the chemistry, as one table
- `world.blood`: the tick
- `brush.blood`, `scenes.blood`, `look.blood`: painting, the five scenes, colours and glow
- `wasm.blood`: the seven functions the page can call
- `page.blood`, `main.blood`: put the page together
- `web/`: the page, its style, and the JavaScript for the canvas, pointer and controls

## What it shows about Blood

The same code runs as native tests and as a 38 KB WebAssembly module with no imports. The page owns
the memory and lends it to each call, and Blood sees an ordinary slice of structs: no `unsafe`, no
pointers, and bounds checks left on.
