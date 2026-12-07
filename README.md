[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/noedistro/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/noedistro/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# VESSKAR NIGHT FERRY v2: 4 rooms + dawn, 20 verb hotspots, 8-step lamp chain, 2 NPC memory ledgers

**Tam Ilves**, apprentice lamp-lighter of **Vesskar**, has to cross the foggy
River Sorn before dawn — but **Old Brann** will not row while the harbor lamp
is dark: *"No lamp, no crossing. Fog eats boats."* The spare oil sits in
**Sella Rook's** Chandler's Store, and Sella keeps an oil ledger: lamp folk
take spare oil — honest lamp folk. Light the lamp, settle both ledgers, ring
the ferry bell, and meet the 06:10 dawn midstream.

## How to play

A point-and-click adventure for keyboard and mouse. Every hotspot wears its
verb on a plate — *Talk to Sella Rook*, *Read oil ledger*, *Use ferry bell* —
and the sentence line always says what a click will do. The memory ledger
panel tracks what Brann and Sella remember about you, line by line, and a
toast announces every memory as it is written down.

- **Click** a hotspot to use it; click the floor to walk; double-click to arrive at once
- **Click an inventory item** to select it, then a hotspot to use it there; click the selected item again to examine it — the notebook opens on that second click
- **1–3** pick a dialogue line · **Esc** closes dialogue or the notebook · **Tab + Enter** plays by keyboard · **M** mutes

The lamp chain runs in eight story steps across four rooms — Lamp Room,
Ferry Dock, Tide Market and the Chandler's Store — tracked on screen as
STEP n/8 and in Tam's keeper's notebook: ask Brann, return his lost pipe for
the winch crank, raise the lamp and fit a wick (the drawer knocks twice),
meet Sella, earn her oil, fetch it past Miso the ferry cat, light the lamp,
then ring and cross.

There are three honest ways to earn Sella's oil: ask honestly once Brann's
pipe is back, show her the keeper's notebook as proof, or bluff her and
bring Brann's word as a vouch. Bluffs and tide lies are written into the
ledgers and remembered — confessing, or a vouch from Brann, settles them.
Sella stamps a fare chit when she grants the oil; show it to Brann, own any
lies, and the dawn ending changes with what the two ledgers hold: trusted,
confessed, or cold. Wrong orders answer with a story line, never a dead end.

## How to run

No build step, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

All art is drawn in canvas code and all sound is synthesised with WebAudio —
the game loads nothing from the network. Staged screenshots are rendered
deterministically with `?shot=cover|store|lamp|ending&seed=1` (see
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
