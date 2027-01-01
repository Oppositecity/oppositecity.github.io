# Word World: adversarial review

Page: https://opposite.city/sandbox/word-world/
Code: `engine.js`, `things.js`, `earth.js`, `rooms.js` and `index.html` in
this folder, with letters from `../word-engine/letters.js`.

Word City moved into Word World on Dec 30. The review of the old Word City
preview is kept on its own branch:
https://github.com/Oppositecity/oppositecity.github.io/blob/word-city-next-11/sandbox/word-city-next/REVIEW.md

## How it was tested

- A headless harness runs the real scripts of this folder in Node with a
  stand-in for WebGL 2. Every frame, pick, zoom, walk, rebase, word table
  and button runs as in the browser. Only the drawing is faked, and map
  tiles never arrive, so this tests the logic, the numbers and the cost of
  the JavaScript, not the GPU or the map.
- Pictures from real Chromium came from GitHub's share-images workflow on
  the throwaway branch `word-world-look`, at phone (390 x 844) and laptop
  size.
- Not tested: a real phone, a real GPU, the tilt sensor on a device.

## Attacks and results

| Attack | Result |
|---|---|
| Hold zoom on 7 points of the screen, 3,000 frames each | Each goes 120 to 136 powers of ten down, after the fix below. |
| Zoom in and out in alternation at random points, 2,000 frames | No broken numbers. |
| Zoom 500 frames deep, then press Out 60 times | Climbs back out, no broken numbers. |
| City and Earth buttons from deep | Each arrives at once. |
| 500 random taps | No broken numbers. |
| Zoom steps of 0, -1, NaN, infinity, a billionth and a billion | Broke the numbers before the fix below; now ignored or clamped. |
| Tilt on, 600 sensor readings with the compass wrapping past 360 degrees | Turns the view with no jumps or broken numbers. Tilt off removes the listener. |
| Drift for 20,000 frames (about 6 minutes) | Through the city, Earth, the galaxy and down into words. Under 210 words built at a time. The fine-print table holds 3,300 of its 32,768 rows. |

## Bugs found and fixed

1. **Zoom could stall on a word too small to see.** Held zoom at the middle
   of the phone screen stopped 83 powers of ten down, heading for FAR in
   SIZE. The word was a few pixels wide and never built, so there was
   nothing to go into. The word you are heading for is now always built,
   however small.
2. **A pinch with no ratio broke the numbers.** Two fingers landing on the
   same pixel give a zoom step of 0 divided by 0. That turned the camera's
   position into NaN and the world stopped drawing. Zoom now ignores a
   step that is not a positive number, and clamps any step to between a
   fifth and five.

## Still open

- **The first frames are heavy.** The open view is about 259,000 letters.
  In the harness the first second costs about 8 to 30 ms of JavaScript a
  frame while blocks build, then 2 to 5 ms. Not measured on a phone.
- **Deep views are heavy to draw.** After 500 frames of zooming, GitHub's
  software-drawn Chromium could not take a picture within 30 seconds; at
  220 frames it could. The JavaScript stays cheap deep in, so the cost is
  in drawing. A real GPU should be much faster, but this is unmeasured.
- **Small reversals.** A held zoom sometimes backs out a few powers of ten
  when the nearest word under the finger changes. It never stays stuck.
- **The fine-print table never starts over.** It has 32,768 rows and drift
  uses about 2,400 an hour, so it would take about 12 hours to fill. If it did,
  new words would print the wrong parts.
- **WordNet says what it says.** Parts come from WordNet, unfiltered, so
  some senses are odd or blunt. This is on purpose.

## Changes in the same pull request

- A wider view: about 73 degrees tall on a phone, 62 on a laptop.
- Words hanging in the air over every nearby block: 90 per block, at every
  height up to about 46 meters, facing every way. AIR, DUST, WIND, LIGHT,
  BIRD, FEATHER, LEAF, CLOUD, SOUND, POLLEN, SEED and SMOKE. Tap one and it
  reads as part of the air.
- A Tilt control: tilt the phone to look around. It shows Tilt on or Tilt
  off, and is hidden where the device has no sensor. On iPhone it asks for
  permission the first time.
- The controls and the reading line are see-through, with a light blur, so
  the world shows behind them. Text stays white.
