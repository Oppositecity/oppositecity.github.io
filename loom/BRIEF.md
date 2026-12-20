# Loom ladder: brief for a fresh Claude

Written in chat on 2026-12-19, from a conversation about "loom" as a word for
the total field of what could stand at any point in a text. Read `CLAUDE.md`
at the repo root first; every rule there applies here. This file only adds
what is specific to this job.

Working title in this brief: LOOM. It is the owner's term in progress, not a
settled name. "Loom" is also the name of an existing family of AI writing
tools (see Prior art), so the owner may rename it. The folder is `loom/`
until then.

## What this is

One field renderer, a ladder of scales, any input.

A **field** is the ranked set of everything that could stand at one point:
the words a model weighs for the next slot, the motifs a story could turn to
next, the tale types a story could belong to. Every piece in the language
corner of this site already draws one field at one scale. This piece draws
them all with one renderer, so the viewer can climb and descend between
scales without leaving the page.

The rungs, smallest to largest:

1. **Token.** The model's full next-token distribution (all 50,257 for
   GPT-2), not a top-k.
2. **Word.** Tokens merged into whole words, so the field reads as language.
3. **Meaning.** The same field re-sorted by any of the 31 PRISM lenses
   (concreteness, danger, touch, smell, age learned, and so on). Likelihood
   stays visible beside the lens score.
4. **Motif.** Which Thompson motifs are active at this point in a story, and
   which tend to come next.
5. **Tale type.** Which ATU tale types the story so far could be, ranked.
6. **Arc.** All 31 lenses charted across the length of the text, the way
   `feelhose/` charts them across the Bluesky firehose.

Two directions over the same data:

- **Writing.** You stand at the cursor; the field ahead of you is open.
  Choosing differently branches the text instead of overwriting it.
- **Reading.** A finished text (a poem, a tale, a press release). At every
  position the field it declined is kept, as in `apophasis/`. How far down
  the field each word sits is the text's surprisal map.

The owner's framing, kept for whoever builds this: a word processor aid and a
reading lens for literary culture, showing possible words from anything
through a descending, browsable scale of likelihood and meaning. Not one word
cloud over a picture: a whole ladder.

## What already exists (reuse it, do not rebuild it)

- `pentimento/index.html`: GPT-2 small running entirely in the tab, weights
  streamed from Hugging Face and stored as bf16, with a logit lens over the
  12 layers. Its forward pass and lens were checked against an independent
  numpy reference (max error about 1e-6), prefill against incremental, and
  its tokenizer against gpt-3-encoder. This is the engine to extract.
- `apophasis/index.html`: one forward pass over a finished sentence gives the
  field at every position at once; replayed with log rank across the page.
  Uses transformers.js with distilgpt2 in a module worker. Two lessons paid
  for there: refuse to draw a flat or degenerate distribution (the tell was
  token ids 0 to 41 and "15.6 bits", exactly log2 of the vocabulary), and on
  phones run inference in a worker with `wasm.numThreads = 1`.
- `shared/lenses.js` and `prism/lex.txt`: 65,360 words by 31 lenses, with
  everyday-English baselines. Already shared by `prism/`, `feelhose/` and
  `copywriter/`. Words no study rated are shown as unrated, never guessed.
- `dof/`: how pinned each slot in a sentence is. Useful as a per-slot
  overview before a field is opened.
- `stories/` (`data.json`, `motifs_all.json`, `tropes.json`, `duchas.json`)
  and `three-indexes/`: the merged folklore index and its deterministic
  matcher. Read their formats from the files; do not assume them.
- `copywriter/`: the draft-steering page. LOOM should become a lens inside it
  (tap a word, see its field) rather than a rival writing tool.

`CLAUDE.md` says shared code waits for evidence. A language-model engine now
lives in two pages and LOOM would be the third, so extract it to
`shared/lm.js`, from pentimento's verified engine. Do not move `pentimento/`
or `apophasis/` onto it in this job unless the owner asks; if that is done
later, one commit per surface, checked headless, behaviour unchanged.

## The field renderer

This is the heart of the piece. Every rung hands it the same shape:

```
Field = {
  scale:    "token" | "word" | "meaning" | "motif" | "tale" | "arc",
  at:       position in the source (token index, beat, character offset),
  entries:  [{ text, p, rank, taken, lens?: {...}, ref?: id }],
  entropy:  bits over the whole distribution,
  inPlay:   2 ** entropy  (how many entries are effectively still possible)
}
```

`p` is a real probability or a real score from a named method, never an
invented one. Each rung says in the page what its numbers are.

How it behaves:

- The field is the largest thing on the page and is directly actionable: tap
  an entry to descend into its own field (each word opens onto what could
  follow it), tap the source text to move along it.
- **Depth is rank.** Rank 1 is nearest; the long tail recedes. Surprisal is
  felt as how far down the taken entry sits. (Proposed in `apophasis/`'s
  notes; not yet built anywhere.)
- **Wherever you stand is the centre.** The owner rejects the idea that a
  branching field becomes unreadable a few steps out; the trouble is drawing
  it from a fixed root. Re-centre on the entry the viewer is at, every time,
  so each step opens equally in all directions. Hyperbolic layout (Poincaré
  disk, after Lamping and Rao's hyperbolic browser) is the known way to fit
  exponential branching without crowding; try it before inventing another.
- Placement: greedy, in probability order, into the nearest free slot,
  spatial-grid accelerated. Pairwise overlap relaxation oscillates at
  density; that was paid for in `pentimento/`. Every word wholly on screen,
  level, clear of its neighbours.
- No automatic camera motion. Things move only when the viewer moved them,
  and the viewer can tell what moved and why.
- Sorting: likelihood by default; any lens, or a lens family, on one tap.
  Every control shows its current value.
- The page opens already doing something: a preset text is loaded and its
  field is drawn before anyone touches anything.

## The rungs in detail

- **Token and word** come from `shared/lm.js`. Show the download size on the
  begin button (pentimento's is about 523 MB).
- **Meaning** joins the word field to `lex.txt` through `shared/lenses.js`.
- **Motif.** "Active here" comes from the three-indexes matcher, unchanged.
  "Likely next" is a statistic computed offline by a script in `scripts/`
  from the tellings in the index: for each motif, which motifs follow it in
  the same tale, and how often. The page reads the script's output file. No
  model invents a motif sequence.
- **Tale type.** The matcher's ranked ATU candidates for the text so far, at
  each beat, so the viewer sees the story narrow toward its type.
- **Arc.** Lens means over a sliding window, plotted along the text. Prior
  art measured one axis (happiness, or sentiment); this measures 31. Optional
  overlay: the six emotional-arc shapes from Reagan et al. 2016, labelled as
  theirs.

## Branches and export

Writing mode keeps every branch. Save trees in the OpenLoom shape (one root,
nodes by id, bookmarked nodes at the tree level) so they open in other loom
tools, and offer an export button. Publishing trees as atproto records is a
later question for the owner, not v1.

## Later inputs and engines

- **Image (phase 0 first).** Two honest routes, which give different fields:
  a matching model (CLIP family) scoring an image against a whole vocabulary,
  per patch so words sit over the regions they describe; or a captioning
  model whose next-token distribution is kept at every step, which gives a
  picture a loom proper. Before any build, write `loom/PHASE0.md` as was done
  for `ximeremix/`: what runs in a phone browser, at what size and speed.
  The image then enters the same ladder: its words read through PRISM,
  matched to motifs, placed on an arc.
- **Bigger models.** The owner's always-on Mac mini can later serve full
  logits from an open-weight model. `shared/lm.js` should expose one call
  (context in, Field out) with the local GPT-2 behind it, so a remote engine
  can be swapped in without touching the renderer. V1 must not depend on it.
- **Base against tuned.** With two engines, the same prompt can be shown
  through a base model and its instruction-tuned version side by side, so
  the field visibly narrows. This is the piece's link to current research on
  mode collapse and forking tokens; see below.

## Prior art and research context (for blurbs and write-ups)

- Loom: Reynolds and McDonell, "Multiversal views on language models" (2021),
  arXiv 2102.06391, and the tool family after it (loom, Loomsidian,
  MiniLoom, exoloom, logitloom at https://vgel.me/logitloom, Tapestry Loom,
  OpenLoom). Those curate sampled branches; this draws the field itself.
- Forking tokens: Bigelow et al., arXiv 2412.07961. High-entropy minority
  tokens in RL training: Wang et al., arXiv 2506.01939.
- Mode collapse: Verbalized Sampling, arXiv 2510.01171; Artificial Hivemind,
  arXiv 2510.22954 (contested by arXiv 2609.33936).
- Story arcs: Reagan et al., "The emotional arcs of stories are dominated by
  six basic shapes" (2016); Jockers' Syuzhet. Reading environments: Voyant
  Tools.

## Licences

Same as `copywriter/BRIEF.md`: NRC-derived lenses are non-commercial only.
GPT-2 weights are MIT. Check each folklore source in `THIRD_PARTY.md` and any
image model's licence before a paid use.

## Look and behaviour

House rules from `CLAUDE.md`: white on black, Courier (this is a Words
piece), boxed inputs and controls, nothing rearranging unless the viewer
caused it, phone first. Lens families keep `feelhose/`'s colours (essence
`#ff8a65`, feeling `#ffe14d`, body `#4dd9ff`, substance `#8cff6a`, life
`#c99bff`, moral `#ff7ad1`) so the pieces read as one body of work. Colour
means a lens family and nothing else.

## How to work, in order

One branch and pull request per step, `(from chat)` on chat's commits. Stop
for the owner where marked.

1. `shared/lm.js` from pentimento's engine, with the same numpy-reference
   check committed as a test.
2. `loom/`: text input, token and word rungs, the field renderer, depth as
   rank, re-centring. Unlisted, on `/yard/`. **Stop for the owner.**
3. Meaning rung and lens sorting; per-slot DOF overview.
4. Branching and OpenLoom export.
5. The motif-sequence script, then motif, tale-type and arc rungs.
   **Stop for the owner.**
6. Image `PHASE0.md`. **Stop for the owner.**
7. The remote-engine call, once the Mac mini serves logits.

Headless checks on every step at 390 and 1280 wide with no console errors: a
fixture text whose field numbers are computed once by reference; a check that
the page refuses a flat distribution; a check that the field never draws a
word over another or off the screen.

## Questions for the owner (do not decide them)

- The name.
- Which direction leads on first open: writing or reading.
- The preset texts it opens with.
- Whether the image route or the story rungs come first after step 4.
- Whether trees should ever publish to atproto.
