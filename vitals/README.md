# vitals

A terminal system monitor that draws your CPU as a heartbeat. An idle machine sleeps at 50 beats per minute. A flat-out one races at 190.

![vitals running in a terminal](screenshot.png)

```sh
blood run vitals.main
```

Linux only, because it reads `/proc`. The terminal needs to be at least 60 x 20.

| Key | Does |
|---|---|
| `c` / `m` | sort processes by CPU / memory (or click the column) |
| `space` | pause |
| `q` | quit |

## How it works

- `proc.blood` reads `/proc`, once a second.
- `model.blood` turns two readings into rates: per core, per process, network.
- `trace.blood` draws graphs with braille characters, which pack 2 x 4 dots into each cell.
- `view.blood` lays out the screen from the state.

## What it shows about Blood

Every function that reads files says so in its type (`needs { std.sys.Fs }`), and the caller decides which file system it gets. The tests hand it one that lives in memory, holding a fake two-core machine, so they check exact numbers without touching the real `/proc`.
