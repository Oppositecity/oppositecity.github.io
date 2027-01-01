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
| Hold zoom on 7 points of the screen, 3,000 frames each | Each goes 127 to 134 powers of ten down. No stalls. |
| Zoom in and out in alternation at random points, 2,000 frames | No broken numbers. |
| Zoom 500 frames deep, then press Out 60 times | Climbs back out, no broken numbers. |
| City and Earth buttons from deep | Each arrives at once. |
| 500 random taps | No broken numbers. |
| Zoom steps of 0, -1, NaN, infinity, a billionth and a billion | Breaks the numbers for good. Fixed in pull request 254. |
| Tilt on, 600 sensor readings with the compass wrapping past 360 degrees | Turns the view with no jumps or broken numbers. Tilt off removes the listener. |
| Drift for 20,000 frames (about 6 minutes) | Through the city, words, Earth and map squares. At most about 600 words built at a time, at the start. The fine-print table holds 3,400 of its 32,768 rows. |

## Bug found

**A pinch with no ratio broke the numbers.** Two fingers landing on the
same pixel give a zoom step of 0 divided by 0. That turned the camera's
position into NaN and the world stopped drawing for good. The fix ignores
a step that is not a positive number and clamps any step to between a
fifth and five. It is in pull request 254.

The two zoom stalls found in the Word City review (a word too small to see,
and a slide onto a letter that never finished) are already fixed here, and
none of the 7 held zooms stalled.

## Still open

- **The first frames are heavy.** The open view is about 259,000 letters.
  In the harness the first second costs about 8 to 33 ms of JavaScript a
  frame while blocks build, then a few ms in the city and up to 12 ms deep
  in. Not measured on a phone.
- **Deep views are heavy to draw.** On a test copy with the same drawing
  code, after 500 frames of zooming GitHub's software-drawn Chromium could
  not take a picture within 30 seconds; at 220 frames it could. The JavaScript stays cheap deep in, so the cost is
  in drawing. A real GPU should be much faster, but this is unmeasured.
- **Small reversals.** A held zoom sometimes backs out a few powers of ten
  when the nearest word under the finger changes. It never stays stuck.
- **The fine-print table is large.** It has 32,768 rows and drift uses
  about 1,600 an hour, so it fills after most of a day, then starts over.
- **WordNet says what it says.** Parts come from WordNet, unfiltered, so
  some senses are odd or blunt. This is on purpose.

## Where the surround changes came from

The wider view, the words in the air, Tilt and the see-through controls came
over from Word City on Jan 1 in pull request 253; see `README.md`.
