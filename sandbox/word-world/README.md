# Word World: where things stand

Live, unlisted: https://opposite.city/sandbox/word-world/

Word World is the one piece. Word City was folded into it on 2026-12-30 and its
pages (`word-city-infinite`, `word-city-next`) now only send people here. New
work on the city, the engine, rooms or the map goes in this folder, on a branch
from the newest `main`.

The `word-city-next-11` branch started from before that merge and edits
`word-engine/engine.js`, which is gone. Do not merge it: everything in it was
brought over here on 2027-01-01. `word-world-surround` is the same work moved over
a second way; what it did better (the pinch guard, taller and more varied words in
the air) is here too, so it need not be merged either.

| From word-city-next-11 | Here |
|---|---|
| Fine-print table starts over when full | `freshRows`. The table is 8 times larger here, so it takes an hour or more to fill |
| Zoom stalled on words too small to see | `aimAt` in `zoom` |
| Zoom stalled sliding onto a letter | `onLetter` in `zoom` |
| Wider view | `size` |
| Words hanging in the air | end of `block` in `things.js` |
| See-through controls | `index.html` |
| Tilt to look around | `feel`, `tiltStep` |
| Opens standing, Drift off | Left out: this opens on the dive, and a touch stops it |
| Sound, Level | Left out: sound was dropped on purpose, and the view levels itself |

## Files

- `engine.js` the camera, zoom, drawing and controls
- `things.js` buildings, blocks, people, vehicles
- `rooms.js` rooms and furniture
- `earth.js` map squares, globe, planets, galaxy
- `matter.js`, `dictionary.js`, `world.js`, `places.js` what things are made of and where
- `../word-engine/` letterforms and the full dictionary

## Watch for

- Lines are long. A `//` comment in the middle of one switches off the rest of
  it, and that has shipped four times. Use `/* */` inside a line.
- Ask for a map square by name every frame (`want`). Dropped requests make a new
  entry, so an old one never finishes.
- Map squares are generators (`ground`, `making`): they `yield` often and `work`
  in `engine.js` spends at most 5 ms a frame on them. Keep a `yield` in any new
  loop over roads or buildings.
- `pace` cuts detail on a slow device and gives it back. Never raise `ease`
  anywhere else.
- Tested on an M1 with the real map. Not yet on a real phone: tilt, pinching.
