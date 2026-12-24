# crypt

A turn-based dungeon crawler for the terminal. Before you may enter a floor, Blood's model checker has to prove
there is a way out of it.

![A hero in a red cloak chased by a ghoul, with the checker's proof on the right](screenshot.png)

## Play

```sh
blood run --release crypt.main          # six hand-made floors, then dug ones for ever
blood run --release crypt.main -- 42    # the same, with dungeons dug from seed 42
```

It needs a terminal of at least 80 x 24 with 24-bit colour.

| Key | |
|---|---|
| arrows, or `w` `a` `s` `d` | move |
| space | stand still for a turn |
| `h` | show the best next move from where you are |
| `u`, `r` | undo a move, restart the floor |
| enter | go deeper once you have escaped |
| `n`, `b` | skip a floor, go back one |
| `q` | quit |

## Rules

You move, then the monsters move, in the order they appear on the map (left to right, top to bottom).

- **Keys and doors.** You pick a key up by walking over it. A locked door uses up one key and stays open.
- **Cracked slabs** fall away when you step off them and leave a pit. You cannot walk into a pit.
- **Ghouls** step towards you: along the direction in which you are farther away, or sideways if that is a tie. If
  something blocks that step they try the other direction, unless you are level with them there. A ghoul walks straight
  into a pit. Its bones fill the hole and make solid ground.
- **Sentries** walk a straight line and turn round at anything in the way, pits included, without losing a turn.
- Walls, locked doors and other monsters block monsters. You cannot walk into a monster. If one steps on you, you are
  caught.
- Reaching the stairs wins at once, before anything else moves.

## How the proof works

`step` in `rules.blood` is the only code that moves anything. The game calls it for every key press, and `proof.blood`
hands the same function to Blood's `verify` package as a model.

The checker is asked to prove a gloomy claim: *the hero never escapes*. It tries every position breadth first.

- **The claim is false.** The checker returns its shortest counterexample, which is the shortest way out. That gives the
  best possible score for the floor.
- **The claim is true.** Every reachable position was visited and none is an escape. There is no way out.
- **The search hits its limit of 200,000 positions.** The game says "not proved". It never calls that unwinnable.

The game asks again from your new position after every move. That is where hints come from, and how it knows the moment
you have trapped yourself.

Dug floors are drawn at random, 72 or more at a time. The ones with no way out and the ones that are too easy are thrown
away, and you get the hardest of the rest. You can watch it happen.

To see the proofs as text, run `blood run --release crypt.main -- prove 42`.

## Files

`rules.blood` the game, `proof.blood` the model, `levels.blood` the hand-made floors, `dig.blood` the dug ones,
`game.blood` one player's session, `art.blood` the pixels, `view.blood` the screen.
