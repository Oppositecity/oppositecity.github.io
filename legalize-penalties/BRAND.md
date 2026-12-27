# LEGALIZE PENALTIES: brand guide

A shirt brand for fans who just watched the flag come out at the worst moment.
One demand, said flatly, on a football field.

## The mark

- **LEGALIZE / PENALTIES** in two lines of slab capitals, flag gold on turf green,
  set between white yard-line bars. That block is the logo and the original shirt.
- A penalty shirt adds the penalty's name in white under the two gold lines
  (LEGALIZE PENALTIES / PASS INTERFERENCE). Same block, same bars.
- Nothing else goes on the field: no ball, no helmet, no stars.
- **The field is on every shirt** (owner asked, 2026-12-27). A yard line every so
  often with four hash marks between. On the original it is the green print. On a
  one-ink shirt it is two strips, above and below the words, and the shirt itself
  is the grass.

## The three designs

- **FIELD**: the original block on the green print.
- **NUMBER**: the penalty where a player's name goes and its yardage as the number
  (HOLDING 10). Pass interference says SPOT: it is a spot foul in the NFL.
- **DEMAND**: LEGALIZE and the penalty's name.

NUMBER and DEMAND are one ink on a colored shirt. The buyer picks both colors: a
product is one design, penalty and ink, and holds every shirt color that ink reads
on. Tags: `art:number` or `art:demand`, `penalty:<id>`, `ink:<name>`. The game's
shirt card shows a design or a color only once such a product is in the store.
Store links cannot carry a color or a size, so the card never asks for a size.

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
and print-on-demand and ad platforms take such listings down.

Team colours are not automatically safe (corrected 2026-12-27). In LSU v. Smack
Apparel (5th Cir. 2008) shirts with no names or logos lost, because school colours
plus words about those teams' games pointed at the teams. So: name a colourway by
its colours only, never pair it with a city, a score, a date or a slogan of a team,
and never advertise it as a team's shirt. Ask a trademark lawyer before selling a
colourway range.

## Sides in the game

The visitor picks two plain colours for their side and two for the other. The page
never offers a team's pair. Your side dresses the offense, most of the crowd and the
near bench; theirs trims the road kit, one corner of the stands and the far bench.
Links can carry both: `#holding/navy-silver/green-white` (penalty, yours, theirs).

## The game

The look stays toy: capsule players, block crowd. The football is real: one drive
carried from snap to snap, penalties walked off from the right spot, declined when
declining is better. The card keeps the running count of what the flags took.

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
