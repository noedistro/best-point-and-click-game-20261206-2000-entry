[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/noedistro/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/noedistro/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# VESSKAR NIGHT FERRY v3: 4 rooms + dawn, 24 hotspots, 9-step lamp chain, 2 NPCs who remember 12 deeds

**Tam Ilves**, apprentice lamp-lighter of **Vesskar**, has to cross the foggy
River Sorn before dawn — but **Old Brann** will not row while the harbor lamp
is dark: *"No lamp, no crossing. Fog eats boats."* The spare oil sits in
**Sella Rook's** Chandler's Store, and both of them keep ledgers on you:
**12 deeds** — six in Brann's book, six in Sella's — each stamped with the
hour it happened. Light the lamp, settle the fare, ring the ferry bell, and
meet the 06:10 dawn midstream.

## How to play

A point-and-click adventure for keyboard and mouse. Every hotspot wears its
verb on a plate — *Talk to Sella Rook*, *Read oil ledger*, *Mend ferry
rope*, *Polish lamp glass* — and the sentence line always says what a click
will do. A nine-pip ribbon under the sentence tracks the lamp chain. Above
each NPC a chip counts their deeds — *BRANN REMEMBERS 3/6* — their speech
bubble quotes what you did and when, and the stamped memory ledger panel
rewrites itself as the night settles.

- **Click** a hotspot to use it; click the floor to walk; double-click to arrive at once
- **Click an inventory item** to select it, then a hotspot to use it there; click the selected item again to examine it — the notebook opens on that second click
- **1–3** pick a dialogue line · **Esc** closes dialogue or the notebook · **Tab + Enter** plays by keyboard · **M** mutes

The lamp chain runs in nine story steps across four rooms — Lamp Room,
Ferry Dock, Tide Market and the Chandler's Store — tracked on screen as
STEP n/9 and in Tam's keeper's notebook: ask Brann, return his lost pipe for
the winch crank, raise the lamp and fit a wick (the drawer knocks twice),
meet Sella, earn her oil, fetch it past Miso the ferry cat, light the lamp,
settle the fare by showing Brann Sella's stamped chit, then ring and cross.
Mending the ferry rope and polishing the lamp glass are remembered too —
Brann watches for the lamp's first light from the dock.

There are three honest ways to earn Sella's oil: ask honestly once Brann's
pipe is back, show her the keeper's notebook as proof, or bluff her and
bring Brann's word as a vouch. Bluffs and tide lies are written into the
ledgers with their hour attached — confessing, or a vouch from Brann,
settles them. Ring the bell with the fare unsettled and you still cross,
but cold. Wrong orders answer with a story line, never a dead end.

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
