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
