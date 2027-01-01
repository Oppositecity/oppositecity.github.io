# Word City preview: adversarial review

Preview: https://opposite.city/sandbox/word-city-next/
Engine: `sandbox/word-engine/engine.js` and `letters.js`, with the city in
`sandbox/word-city-next/city.js`.

This is the first adversarial review of the preview. The aim was to break
it: hammer the controls, zoom without stopping, tap at random, run the
drift for a long time, and look for crashes, broken numbers, stuck zooms,
wrong words and slow frames.

## How it was tested

- A headless harness runs the real `engine.js` and `city.js` in Node with a
  stand-in for WebGL 2. Every frame, pick, zoom, rebase and word table runs
  exactly as in the browser. Only the drawing itself is faked, so this
  tests logic, numbers and timing of the JavaScript, not the GPU.
- Pictures from real Chromium came from GitHub's share-images workflow on
  the throwaway branch `word-city-next-look`, at phone (390 x 844) and
  laptop size.
- Not tested: a real phone or a real GPU. The cloud browser here has no
  WebGL 2, and no device with one was reachable.

## Attacks and results

| Attack | Result |
|---|---|
| Zoom in and out in alternation, 2,000 frames | No broken numbers. Ends where it should. |
| Zoom 20 levels deep, then press Out 200 times | Climbs all the way out past the city to EARTH and beyond. No broken numbers. |
| City button from 200 levels deep | Back in the city at once. |
| 500 random taps anywhere | No broken numbers. |
| Level on and off after zooming in | Rebuilds in place both ways. |
| Wheel deltas of a million | Clamped. No broken numbers. |
| Drift for 40,000 frames (about 11 minutes) | Reaches 52 levels deep and back. Memory held: under 350 words built at a time. |
| Hold zoom on 6 points of the screen, 3,000 frames each | Each goes 80 to 115 powers of ten down. |

## Bugs found and fixed

1. **Fine print ran out of room and printed the wrong words.** Every word
   whose parts are printed in fine print takes a row in a table of 4,096
   rows. A long drift or a lot of tapping filled the table in about 12
   minutes. After that every new word printed the city's own entry in
   place of its parts. Now the table starts over when it is full: the
   city's own entries keep their rows, every other row is handed out
   again, and each word on screen is rewritten with its new row. It starts
   over at most once every ten seconds or so. Each word now takes rows two
   levels deep, not three, so the table fills more slowly: after 11
   minutes of drift it holds 3,200 rows, against 3,800 before.
2. **Zoom could stall on a word too small to see.** Zooming toward a word
   that was only a few pixels wide aimed at it, but the word was never
   built, so there was nothing to go into and the camera swung back and
   forth. The word you are heading for is now always built, however small.
3. **Zoom could stall sliding onto a letter.** When a finger was between
   the letters of a tiny word, the camera slid sideways onto a letter, but
   once it was on the letter it kept sliding by smaller and smaller steps
   and never went in. Tiny words no longer slide, and a slide that is
   already done goes straight in.

## Still open

- **Phone cost.** The city is about 220,000 letters. The JavaScript takes
  about 2 ms a frame at the start and 6 to 11 ms deep in, in the harness.
  On an older phone the deep frames may drop below 60 a second. Not
  measured on a real phone.
- **The dictionary is 1.8 MB.** It loads after the city, so the page opens
  at once, but a slow connection waits a few seconds for words beyond the
  city's own.
- **Small reversals.** A held zoom sometimes backs out a few levels before
  going on, when the nearest word under the finger changes. It never gets
  stuck, but it can feel like a hiccup.
- **Run-together words deep in.** In deep views, rows of fine print that
  lie on top of each other can read as one made-up word, like
  SOMCOMPLETION (SOMETHING under COMPLETION). Each word is spelled right,
  but where two overlap the eye joins them. Seen in the real-Chromium
  picture of a deep zoom.
- **WordNet says what it says.** Parts come from WordNet's meronyms and
  definitions, unfiltered, so some senses are odd or blunt. This is on
  purpose: no topic is censored.
- **Tilt is untested on a device.** Tilt to look around uses the phone's
  orientation sensor. On iPhone it asks for permission the first time.

## Changes in the same pull request

- Opens standing in the city, not on the drift tour. Drift still starts
  the tour.
- A wider view: about 73 degrees tall on a phone, 62 on a laptop.
- 420 words hang in the air all round the street, at every height and
  distance, so there are words wherever you look.
- A Tilt control: tilt the phone to look around. It shows Tilt on or Tilt
  off, and is hidden where the device has no sensor.
- The controls and the reading line are see-through, with a light blur,
  so the city shows behind them. Text stays white.
