# pulse

Write a song as text, get a WAV back.

```
section run 8
  chords  i VI III VII i iv VI V7
  kick    X.x..... X.x...x.
  bass    1.1.1.1. 1.1.5.1.
  pad     x~~~~~~~ ~~~~~~~~
  chip    8~~~~~7~ 5~~~~~~~ | 6~~~~~7~ 8~~~~~~~ | ...
```

Listen to [preview.ogg](preview.ogg), rendered from [songs/first.pulse](songs/first.pulse): a resting
heartbeat that wakes up, runs, and rests again.

## Run it

From the top of this repository:

```
blood run pulse.main -- pulse/songs/first.pulse -o out.wav   # render a song
blood run pulse.main -- pulse/songs/first.pulse --check      # look for mistakes only
blood run pulse.main -- --dream 42                           # compose a song and print its text
blood run pulse.main -- --dream 42 -o dream.wav              # and render it as well
```

```
  ♥ Resting Heart
    D minor, 100 bpm, 46 bars

    ▂▂▂▃▃▃▅▄▄▅▄▄▅▅▄▅▄▅▅▆▅▆▆▅▆▆▅▆▆▇██▇█▇███▇██▇▅▄▄▄▄▅▇█▇▇████▇▇█▇▆▅▄▃▄▄▃▃▂▁▁▁
    still wake        climb       run         hold  run         rest

    length    1:54
    loudness  -16.0 LUFS
    peak      -1.1 dBTP
```

A two-minute song takes about half a minute. Put `--release` after `blood run` and it takes about ten
seconds, after a slower first build.

A mistake is shown where it is:

```
bad.pulse:5:3: there is no instrument called 'kik'. Did you mean 'kick'?
      kik x...
      ^
```

## Write a song

Settings come first, and all of them are optional. `#` starts a comment.

| Setting | Values |
|---|---|
| `title` | any words |
| `tempo` | 40 to 240 |
| `key` | a note and `major`, `minor`, `dorian`, `phrygian` or `harmonic` |
| `meter` | `2/4` to `7/4` |
| `swing` | 50 (straight) to 70 |
| `space` | `dry`, `room`, `hall` or `cathedral` |
| `pump` | 0 to 12, how many decibels the kick pushes everything else down |
| `loudness` | -30 to -10 LUFS |
| `seed` | a whole number, for the small differences in a player's timing |

Then come sections, such as `section verse 8` for eight bars, and a `play` line with the order.
A beat has four steps, so a bar of 4/4 has 16. Spaces are only there for you, `|` marks the end of a bar,
and a line that starts with `|` carries on the track above. Short patterns repeat.

| Track | Steps |
|---|---|
| `kick` `snare` `clap` `rim` `hat` `open` `heart` `boom` | `x` hit, `X` accent, `o` ghost, `.` rest |
| `bass` `growl` `arp` | `1` to `9`, then `a` to `f`, counted from the root of the chord; `~` holds |
| `chip` `string` `keys` `bell` `voice` | the same, counted from the key note |
| `pad` `choir` `strum` | `x` plays the chord, `~` holds |
| `riser` `swell` | `x` starts, `~` stretches |

`chords i VI iv V7` gives one chord per bar, and `chords i | iv V` puts two in the second bar. Upper case
is major, lower case is minor, and `7` or `sus` can follow. After a track name, `+` and `-` move it by
octaves, `:3` sets its level from 1 to 9, and `:2>7` moves it over the section.

A song can last six minutes.

## How it works

The text becomes a list of sections. Each chord is voiced so that its notes move as little as possible
from the chord before. Every step becomes a sound at an exact nanosecond, and the `audio` package plays
them all, adds the room, and masters the result to the loudness you asked for. `--dream` writes ordinary
song text: chords and rhythms come from short lists, and the melody lands on chord notes on every beat.
The same text always gives the same file, byte for byte.

## What it shows off in Blood

The `audio` package: a whole synthesizer, mixer and loudness meter that ships with the language. And
`provide`: the tests run the real program against a file system and a terminal that exist only in memory.
