# LEGALIZE PENALTIES: brand guide

A shirt brand for fans who just watched the flag come out at the worst moment.
One demand, said flatly, on a football field.

## The mark

- **LEGALIZE / PENALTIES** in two lines of slab capitals, flag gold on turf green,
  set between white yard-line bars. That block is the logo and the original shirt.
- A penalty shirt adds the penalty's name in white under the two gold lines
  (LEGALIZE PENALTIES / PASS INTERFERENCE). Same block, same bars.
- Nothing else goes on the field: no ball, no helmet, no stars.

## Colour

| Name | Hex | Use |
|---|---|---|
| Turf | `#217020` | the field, the print's ground |
| Deep turf | `#0c330d` | panels and sheets over the game |
| Flag gold | `#FFF23A` | the brand words, flags, highlights |
| Chalk | `#FFFFFF` | yard lines, penalty names, all reading text |
| Night | `#05070d` | stadium sky, page ground |

Gold is for the brand words and the flag only. Body text is chalk white, never dimmed.

## Type

- **Alfa Slab One** (SIL Open Font License), self-hosted at `/fonts/alfa-slab-one-400.ttf`:
  the brand words, the scoreboard, the flag call, jersey numbers. Capitals only.
- **Courier Prime**: everything you read or tap (play calls, buttons, sizes, prices, notes).

## Voice

- Short, flat, in capitals for calls: FLAG ON THE PLAY. HOLDING · OFFENSE · NUMBER 64.
- The grievance is the joke; the brand never explains it or winks.
- Name the penalty, never the team.

## What stays off everything

Team names, team logos, league marks and names, player names, numbers tied to
a real player, and real broadcast graphics. These are trademarks or likenesses
and print-on-demand and ad platforms take such listings down. Team colours are
fine on their own; the yard lines already say football.

## Shirts and the store

- Store: https://legalizepenalties.printify.me/ (Printify Pop-Up Store; it takes the
  order, prints and ships).
- Made through the Opposite City merch pipeline (repo `shoppositecity`), with
  `"shop": "legalize-penalties"` in a drop.
- A penalty's product is tagged `penalty:<id>` (ids as in the game: holding, dpi,
  roughing, false-start, facemask, offside, grounding, clipping, celebration,
  delay, forward, too-many) or has the slug `legalize-penalties-<id>-tee`.
  The game finds it there and its card opens that product; penalties without
  one show their print and point to the original.

## Controls on brand pages

Thin boxes in the text colour; the one that is on fills white with black text.
Every toggle says what it is set to (BROADCAST / OVERHEAD, WATCH / YOU CARRY, SOUND ON / OFF).
