[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/noedistro/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/noedistro/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# VESSKAR NIGHT FERRY: 3 rooms + dawn crossing, 16 verb hotspots, 5-step lamp puzzle, 1 ferryman who remembers you

**Tam Ilves**, apprentice lamp-lighter of **Vesskar**, has to cross the foggy
River Sorn before dawn — but **Old Brann** will not row while the harbor lamp
is dark: *"No lamp, no crossing. Fog eats boats."* Light the lamp, ring the
ferry bell, and meet the 06:10 dawn midstream.

## How to play

A point-and-click adventure for keyboard and mouse. Every hotspot wears its
verb on a plate — *Talk to Old Brann*, *Open wick drawer*, *Use ferry bell* —
and the sentence line always says what a click will do.

- **Click** a hotspot to use it; click the floor to walk; double-click to arrive at once
- **Click an inventory item**, then a hotspot, to use the item there; click the item again to examine it
- **1–3** pick a dialogue line · **Esc** closes dialogue or the notebook · **Tab + Enter** plays by keyboard · **M** mutes

The lamp puzzle runs in five story steps, tracked on screen and in Tam's
keeper's notebook: ask Brann, return his lost pipe for the winch crank, raise
the lamp and fit a wick (the drawer knocks twice), fetch oil past Miso the
ferry cat, then oil, strike, and ring. Brann remembers what you do — return
his pipe and he helps; lie about the tide and he will remember that too.
Wrong orders answer with a story line, never a dead end.

## How to run

No build step, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

All art is drawn in canvas code and all sound is synthesised with WebAudio —
the game loads nothing from the network. Staged screenshots are rendered
deterministically with `?shot=cover|lamp|market|ending&seed=1` (see
`shots.json`).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
