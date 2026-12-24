# LOOM: picture to field, phase 0 (draft)

Status: a plan, nothing measured, no image weights in the repo. This is step 5
of the brief (`loom/BRIEF.md`), and the build stops here for the owner.
First drafted by another AI in the owner's zip of 2026-12-19; kept as the
starting point, with the measurements left blank rather than guessed.

## Two routes, two different fields

1. **Matching (CLIP family).** An image model and a text model in one space
   score the whole picture, or regions of it, against a vocabulary. The field
   is a similarity over words, not a chance of a next word, so it gets its own
   unit and is never mixed with GPT-2's probabilities. Its words then read
   through PRISM and the folklore matcher like any other words.
2. **Captioning.** A captioning model writes a caption one token at a time,
   and each step has a next-token field like GPT-2's. The picture then climbs
   the same ladder as a text (token, word, meaning, motif, tale, arc), labelled
   as the caption model's field, not a continuation of anything.

## What phase 0 measures, before any build

| | matching | captioning |
|---|---|---|
| download (MB) | not measured | not measured |
| peak memory | not measured | not measured |
| time to first field, phone (390 px) | not measured | not measured |
| time to first field, laptop | not measured | not measured |
| weights licence, paid use | not checked | not checked |

The phone figure is the one that decides: the page runs one WASM thread.

## Gate

- Fill the table on real hardware with the real weights.
- Check each model's licence before any paid use.
- Stop for the owner to choose the route and the budget before any image
  runtime code is written.
