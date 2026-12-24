# artery

One picture, painted by everyone who has the page open. Pixels show up in the other browsers
almost at once, the picture survives a restart, and you can play back how it was made.

![A pixel canvas on a burgundy wall, with a rack of sixteen ink-filled test tubes below it](screenshot.png)

## Run it

```
blood run artery.main
```

Then open http://127.0.0.1:7070 in two windows and paint in one of them.

| Flag | Default | What it does |
|---|---|---|
| `--port PORT` | `7070` | Port to listen on. `0` picks a free one. |
| `--db FILE` | `artery.db` | The SQLite file that keeps the picture. Made if missing, folders too. |
| `--open` | off | Lets other machines connect. Without it, only this one can. |

Flags go after `--`: `blood run artery.main -- --port 8080 --db party.db --open`. There are no
accounts, so with `--open` anyone who can reach the port can paint.

## Controls

| | Mouse | Touch | Keyboard |
|---|---|---|---|
| Paint | drag | one finger | arrows, then Enter (Shift moves by 8) |
| Move | right-drag | two fingers | |
| Zoom | wheel | pinch | `+` `-`, and `f` to fit |
| Colour | click a tube | tap a tube | `[` `]`, or arrows in the rack |

`m`, or the button with four arrows, makes a plain drag move the canvas. Each page has 400 ink, one
per pixel, and gets 40 back a second. The tubes show how much is left.

## How it works

Painting is a `POST`. The server checks the stroke, saves it, and then sends it to every open page.
Your own pixels show straight away and are confirmed when they come back.

Pages listen over server-sent events. Every connection starts with the whole picture, 8 KB packed
two pixels to a byte, and after that strokes arrive numbered. A page that sees a gap in the numbers,
or hears nothing for 25 seconds, reconnects and gets the whole picture again, so nothing stays
missing. Whatever you painted while offline is sent then.

The database holds only the list of strokes. The picture is that list laid down in order, and the
replay is the same list played slowly.

**Why not WebSockets?** Blood's `http` package has a ready-made hub for server-sent events. For
WebSockets it only has the frame format, so the handshake, pings, closing and fan-out would all be
code here. Painting is a few small requests a second, which plain `POST` handles well.

## Limits

- The ink limit is per open page, not per person, so reloading refills it. A second limit covers
  all pages together: 2,000 pixels a second.
- Browsers allow about six live tabs per address over plain HTTP. A seventh in the same browser waits.
- The history is never trimmed.

## What it shows off

- **Services and layers.** The server asks for a database, a clock, random numbers and an event hub.
  The tests hand it an in-memory database and a clock they control, and call the routes with no socket.
- **One binary.** The page, the web server and SQLite are in a single file.
- **Bound SQL.** In `sql"... WHERE id > $after"` the value is a parameter, never part of the text.
