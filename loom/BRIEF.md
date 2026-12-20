# Loom ladder: brief for a fresh Claude

First written in chat on 2026-12-19, from a conversation about "loom" as a
word for the total field of what could stand at any point in a text.
Critiqued and rewritten in chat on 2026-12-20 against the code it relies on;
what changed and why is at the end. Read `CLAUDE.md` at the repo root first;
every rule there applies here. This file only adds what is specific to this
job.

Working title: LOOM. It is the owner's term in progress, not a settled name.
"Loom" is also the name of an existing family of AI writing tools (see Prior
art), and `registry-master.json` already holds an old concept called
LoomStream, so the owner may rename it. The folder is `loom/` until then.

## What this is

One field renderer, a ladder of scales, any input.

A **field** is the ranked set of everything that could stand at one point:
the words a model weighs for the next slot, the motifs a story could turn to
next, the tale types a story could belong to. Every piece in the language
corner of this site already draws one field at one scale. This piece draws
them all with one renderer, so the viewer can climb and descend between
scales without leaving the page.

The rungs, smallest to largest:

1. **Token.** The model's next-token distribution over the whole vocabulary
   (50,257 for GPT-2). Every number the page states (entropy, the taken
   word's rank, how much chance is drawn) is computed over all of it.
2. **Word.** The token field read as words: case and leading-space variants
   of one word merged and their chances added (" Sea", " sea" and "sea" are
   one entry, "sea"); pieces that would attach to the word before shown with
   a leading hyphen ("-ing"). This is a re-grouping of the token field, not
   a new distribution, and the page says so. It does not look ahead to
   finish words that take several tokens; that would cost a forward pass per
   candidate and is a later question.
3. **Meaning.** The same field arranged by any of the 31 PRISM lenses.
   Likelihood stays visible beside the lens score.
4. **Motif.** Which Thompson motifs are active at this point in a story, and
   which tend to come next.
5. **Tale type.** Which ATU tale types the story so far could be, ranked.
6. **Arc.** All 31 lenses charted across the length of the text, the way
   `feelhose/` charts them across the Bluesky firehose.

### Reading and writing are one gesture

The first draft had two modes. They are one:

- The page always holds a **text** (a preset, or whatever the viewer pastes
  or types). One pass over it keeps the field at every slot, as in
  `apophasis/`. How far down its field each word sits is the text's
  surprisal map. That is reading.
- Tapping any declined word in a slot's field **branches** the text there:
  the context becomes the text up to that slot plus the tapped word, and the
  field that opens is what could follow it. Tapping again goes on down the
  branch. That is writing. The text is the trunk; nothing is overwritten.

So there is no mode switch, only "where you stand": a slot on the trunk, or
a node on a branch.

The owner's framing, kept for whoever builds this: a word processor aid and a
reading lens for literary culture, showing possible words from anything
through a descending, browsable scale of likelihood and meaning. Not one word
cloud over a picture: a whole ladder.

## What already exists (reuse it, do not rebuild it)

- `pentimento/index.html`: GPT-2 small running entirely in the tab. The
  fp32 safetensors file is streamed from Hugging Face (548 MB, not 523) and
  held as bf16, with a KV cache and a logit lens over the 12 layers. Its
  forward pass and lens were checked against an independent numpy reference
  (max error about 1e-6), prefill against incremental, and its tokenizer
  against gpt-3-encoder. This is the engine to extract. Three things in it
  do not fit LOOM as it stands, and the extraction must change them:
  - `forward()` returns the residual stream at the **last position only**.
    Reading needs the field at every position, so the shared engine returns
    the final hidden state for every position and unembeds each.
  - Every step runs the logit lens over all 13 stages, which is 13
    unembeddings (each 50,257 by 768). LOOM needs the final layer only;
    the lens stays out of the shared engine.
  - It saves the converted weights in the Cache API as `pentimento-gpt2-v1`,
    keys `/bf16-index` and `/bf16-arena`. Same origin, same conversion: the
    shared engine reads and writes that same cache, so anyone who has opened
    PENTIMENTO never downloads the model again for LOOM, and the other way
    round.
- `apophasis/index.html`: one forward pass over a finished sentence gives the
  field at every position at once; replayed with log rank across the page.
  Uses transformers.js with distilgpt2 in a module worker. Two lessons paid
  for there: refuse to draw a flat or degenerate distribution (the tell was
  token ids 0 to 41 and "15.6 bits", exactly log2 of the vocabulary), and on
  phones run inference in a worker with `wasm.numThreads = 1`.
- `shared/lenses.js` and `prism/lex.txt`: 65,360 words by 31 lenses, with
  everyday-English baselines. Already shared by `prism/`, `feelhose/` and
  `copywriter/`. Words no study rated are shown as unrated, never guessed.
- `dof/`: how pinned each slot in a sentence is, measured from Datamuse
  synonyms. LOOM does not call it. The model's own entropy at each slot is
  the same overview from the same field ("in play", below), with no second
  source to disagree with it.
- `stories/` (`data.json`, `motifs_all.json`, `tropes.json`, `duchas.json`,
  `tellings/`, `mdetail/`) and `three-indexes/`: the merged folklore index
  and its matcher. What the data actually holds matters for the motif rung:
  `data.json` `t` is 2,251 ATU tale types, each with an **ordered list of
  motif indexes** into `m` (3,861 motifs); `tellings/` is 400 files of plain
  tale texts by type, with **no motif tagging**.
- `copywriter/`: the draft-steering page. Later, LOOM becomes a lens inside
  it (tap a word, see its field). The standalone `loom/` page comes first,
  because the renderer has to exist before it can be embedded.

`CLAUDE.md` says shared code waits for evidence. A language-model engine now
lives in two pages and LOOM would be the third, so extract it to
`shared/lm.js` (and its worker, `shared/lm-worker.js`), from pentimento's
verified engine. Do not move `pentimento/` or `apophasis/` onto it in this
job unless the owner asks; if that is done later, one commit per surface,
checked headless, behaviour unchanged.

## The engine contract

One call, context in, field out, so a remote engine can replace the local
one without touching the renderer:

```
lm.field(ids)        -> Field at the end of ids
lm.fields(ids, from) -> Field at every position from `from` to the end,
                        delivered in chunks as they are computed
```

The worker keeps one KV cache. A call finds the longest common prefix with
what is already in the cache, rewinds to it (setting the position back is
enough: the keys and values before it are unchanged), and runs only the
rest. So moving between sibling branches costs only the branch tokens, and
no cache snapshots are needed (one would be about 75 MB).

The text is prefixed with `<|endoftext|>` (id 50256) so the first word has a
field too. Context is capped at 1,024 tokens; the page says so rather than
truncating silently.

Inference is plain JavaScript. A whole poem (about 100 tokens) is roughly
25 GFLOP of prefill; expect tens of seconds on a laptop and more on a phone.
`fields` therefore runs in chunks and the page fills slot by slot as they
arrive.

## The field

Every rung hands the renderer the same shape:

```
Field = {
  scale:    "token" | "word" | "meaning" | "motif" | "tale" | "arc",
  at:       position in the source (token index, beat, character offset),
  entries:  [{ text, p, rank, taken, lens?: {...}, ref?: id }],
  entropy:  bits over the whole distribution,
  inPlay:   2 ** entropy  (how many entries are effectively still possible),
  total:    how many entries the full distribution has,
  drawnP:   how much of the chance the entries passed to the renderer hold
}
```

`p` is a real probability or a real score from a named method, never an
invented one. Each rung says in the page what its numbers are. The worker
passes the top 512 entries of a token field plus the taken entry's own rank
and chance; entropy and rank are computed over the whole vocabulary before
it cuts.

## The renderer

This is the heart of the piece.

**One disk.** The first draft asked for depth as rank, re-centring, a
hyperbolic layout and greedy placement without saying how they fit. They are
one picture:

- **Where you stand is the centre.** The centre is the slot itself: the
  words just before it, and an open gap.
- **Radius is rank, on a hyperbolic scale.** Rank 1 sits nearest the
  centre; radius grows with log rank and approaches the rim without reaching
  it (Poincaré-disk radial map, r = tanh(k · log2(1 + rank))). An
  exponentially long tail fits in a finite disk without crowding the head.
  A few rank marks ("10", "100", "1,000", "10,000") above the centre read
  the scale. This is "depth is rank".
- **Size is chance.** A likelier word is set larger.
- **Angle is free in likelihood order, and meaning in lens order.** Sorted
  by likelihood, each word's bearing comes from its token id, so a word
  tends to sit at the same bearing in every field and the eye can follow
  it. Sorted by a lens, bearing is the lens score: low at seven o'clock,
  sweeping clockwise over the top to high at five o'clock; the wedge at the
  bottom holds the words no study rated, labelled as unrated. Rank still
  sets the radius, so likelihood stays visible beside the lens.
- **Re-centring.** Tapping a word makes it part of the context and puts you
  at the next slot, with the new field around you. Each step opens equally
  in all directions; the tree is never drawn from a fixed root, which is
  where the "too messy after ten steps" problem came from.
- **Placement.** Greedy, in probability order, each word into the nearest
  free spot to its target, on a spatial grid. Pairwise overlap relaxation
  oscillates at density; that was paid for in `pentimento/`. Every word
  wholly on screen, level, clear of its neighbours. The taken word is placed
  first, wherever it ranks. Whatever does not fit is not drawn and is
  counted: "+49,812 more, holding 3% of the chance".
- **Marks.** The taken word is bold. A word already explored as a branch
  from here is underlined. Colour means a lens family and nothing else: in
  likelihood order every word is white.
- No automatic camera motion. Things move only when the viewer moved them.
- Every control shows its current value. The page opens already doing
  something (see Opening).

**The text strip** above the disk holds the text, tappable word by word
(unboxed: these are words inside a reading). The slot you stand on is filled
white with black type. Under the strip, one line states the slot: which word
stood there, its rank out of 50,257, its chance, how many entries are in
play, and how much of the chance is drawn.

**In play.** A switch writes each slot's in-play count under its word in the
strip: the per-slot overview of where the text was pinned and where it was
free. This replaces calling `dof/`.

## Opening

The first draft said both "the page opens already doing something" and
"show the download size on the begin button" (548 MB). Those conflict unless
the opening does not need the model. So:

- `scripts/loom-fixture.py` computes, once, with numpy and the real weights,
  the fields of each preset text (top 512 entries per slot, entropy, taken
  rank and chance) into `loom/presets.json`. The page opens on the first
  preset with its fields drawn and nothing downloading.
- The model loads only when the viewer goes somewhere the presets do not
  cover: their own text, or a branch. The begin button names the size, and
  says "already saved" when the PENTIMENTO cache holds it.
- The same script is the numpy reference: it doubles as the check that the
  browser engine's numbers are right.

## The rungs in detail

- **Token and word** come from `shared/lm.js`.
- **Meaning** joins each word to `lex.txt` through `shared/lenses.js`, with
  its suffix trimming, unchanged.
- **Motif.** "Active here" comes from the three-indexes matcher, unchanged.
  "Likely next" cannot come "from the tellings", as the first draft said:
  the tellings carry no motif tags. Two honest sources, in this order:
  1. The ordered motif lists of the 2,251 ATU type entries: for each motif,
     which motifs follow it within the same type, and how often. Label it
     as "order in the type descriptions".
  2. Later, the matcher run over the 400 tellings to place motifs by
     position in real texts. Noisier; label it as matched, not annotated.
  A script in `scripts/` computes it offline; the page reads the file. No
  model invents a motif sequence.
- **Tale type.** The matcher's ranked ATU candidates for the text so far, at
  each beat, so the viewer sees the story narrow toward its type.
- **Arc.** Lens means over a sliding window, plotted along the text. Prior
  art measured one axis (happiness, or sentiment); this measures 31. Optional
  overlay: the six emotional-arc shapes from Reagan et al. 2016, labelled as
  theirs.

## Branches and export

Every branch is kept for the session. Export writes the tree as an OpenLoom
file (`.openloom.json`), using the published field names
(https://rocketbro.github.io/projects/openloom/loom-trees and
https://rocketbro.github.io/projects/openloom/nodes):

```
LoomTree: id, title, description, lastModified, systemMessage, rootNodeId,
          currentNodeId, nodes {id: Node}, bookmarkedNodes {id: Node}
Node:     id, text, author ("user"|"assistant"|"system"), modelId,
          createdTime, parentId, childrenIds, rememberedChildId,
          isBookmarked, bookmarkTitle
```

One node per token. Every node is `author: "user"`, `modelId: "User"`: the
viewer wrote the trunk and chose every branch word. The tree's description
records that the words were offered by GPT-2 small. Publishing trees as
atproto records is a later question for the owner, not v1.

## Later inputs and engines

- **Image (phase 0 first).** Two honest routes, which give different fields:
  a matching model (CLIP family) scoring an image against a whole vocabulary,
  per patch so words sit over the regions they describe; or a captioning
  model whose next-token distribution is kept at every step, which gives a
  picture a loom proper. Before any build, write `loom/PHASE0.md` as was done
  for `ximeremix/`: what runs in a phone browser, at what size and speed.
  The image then enters the same ladder: its words read through PRISM,
  matched to motifs, placed on an arc.
- **Smaller engine for phones.** distilgpt2 (6 layers) has the same
  vocabulary and file layout; the engine counts layers itself. Offer it
  only after the same reference check passes for it.
- **Bigger models.** The owner's always-on Mac mini can later serve full
  logits from an open-weight model behind the same `field` call. V1 must
  not depend on it.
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
- Hyperbolic layout: Lamping and Rao's hyperbolic browser (1995); Nickel and
  Kiela, Poincaré embeddings (2017).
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

One branch and pull request per step where practical, `(from chat)` on
chat's commits. Stop for the owner where marked.

1. `shared/lm.js` and `shared/lm-worker.js` from pentimento's engine, with
   the changes above. Checks: a tiny random GPT-2-shaped model run through
   both the worker's code and a numpy forward (no download, runs anywhere);
   the full GPT-2 against numpy on a machine that can reach Hugging Face.
2. `loom/`: text strip, token and word rungs, the disk, re-centring,
   lens order (the meaning rung), the in-play overview, branches and
   OpenLoom export. Unlisted, on `/yard/`. Meaning is in this step, not the
   next: likelihood and meaning together are the owner's framing, and
   without the lens the page is a token tree like others already made.
   **Stop for the owner.**
3. `scripts/loom-fixture.py` run on real weights, `loom/presets.json`
   committed, page opens on it. (Can land with step 2 if the machine can
   reach Hugging Face.)
4. The motif-sequence script, then motif, tale-type and arc rungs.
   **Stop for the owner.**
5. Image `PHASE0.md`. **Stop for the owner.**
6. The remote-engine call, once the Mac mini serves logits.

Headless checks on every step at 390 and 1280 wide with no console errors: a
fixture text whose field numbers are computed once by reference; a check that
the page refuses a flat distribution; a check that the field never draws a
word over another or off the screen.

## Questions for the owner (do not decide them)

- The name (and whether LoomStream in the master registry is the same idea).
- The preset texts it opens with.
- Whether the image route or the story rungs come first after step 3.
- Whether trees should ever publish to atproto.

Settled by this rewrite, the owner may overrule: which direction leads on
first open (there is one gesture, so nothing to choose; the page opens on a
preset text, read).

## What changed from the first draft (2026-12-20)

1. Reading needs the field at every position; pentimento's `forward()`
   returns only the last. The engine contract now says so.
2. The logit lens is out of the shared engine: LOOM needs one unembedding
   per position, not 13.
3. The shared engine uses pentimento's existing model cache, so the 548 MB
   download happens once across both pieces. The size was given as 523 MB.
4. "All 50,257" and "every word on screen, clear of its neighbours" cannot
   both hold. Numbers are computed over the whole vocabulary; drawing stops
   where space does, and the remainder is counted on screen.
5. The word rung was undefined. It is now a stated re-grouping of the token
   field, with no hidden lookahead.
6. Depth as rank, re-centring, hyperbolic layout and greedy placement are
   now one disk with one meaning per axis.
7. Reading and writing are one gesture (branch from any declined word), so
   the open question "which leads" goes away.
8. Branches cost only their own tokens: the KV cache rewinds to the shared
   prefix. Branching moves into the first build, because it is what
   descending is.
9. OpenLoom export now names the published fields instead of a paraphrase.
10. "Likely next motif from the tellings" was not possible: the tellings
    carry no motif tags. The ordered motif lists in the ATU type entries are
    the source, labelled as such.
11. `dof/` uses Datamuse; the per-slot overview now comes from the model's
    own entropy at each slot.
12. "Opens already doing something" and "a 548 MB begin button" conflicted.
    Presets are computed offline so the page opens with real fields drawn.
13. The meaning rung moves into the first stop, with the renderer.

## Second round (2026-12-20, from the owner's upgrade notes)

The owner asked for a multi-scale workbench: the rungs joined up, re-centring
only on the viewer's own move, surprise and meaning readable at a glance.
What was built, and the decisions taken on the way:

- **All six rungs exist.** Token, word and meaning on the disk; motif and tale
  type on the same disk, from the three-indexes matcher (copied verbatim into
  `shared/match.js` by `scripts/loom-folk.py`, which also writes
  `loom/folk.json`); arc as one line per lens of the chosen lens's family
  along the text.
- **One contract, one guard.** Every rung builds `{scale, at, entries,
  entropy, inPlay = 2^entropy, total, unit}`. Before drawing, the page
  refuses a field that is empty, has an impossible weight, chances adding to
  more than one, or no proper entropy, and a model field that is flat or
  broken. A refused field shows why and draws nothing.
- **Units are kept apart.** Each field names its unit: model probability,
  share of counts from the folklore index, matcher score, or lens mean. The
  line under the strip says which ("counts from the index, not the model").
- **Reading and writing are back as two modes, at the owner's word** (this
  overrides "one gesture" above). "A tap on a word reads it": the word is
  picked, boxed, and stays picked on every rung until the viewer moves along
  the text. "Writes it": the tap branches, as before.
- **The picked word carries up the ladder.** On meaning it shows its lens
  rows; on motif and tale the matcher reads the text with the picked word in
  the slot (the tale rung says how each type's rank moved); on arc a ring
  marks the lens mean with the swap.
- **Surprise and meaning at a glance.** For a picked word: rank, chance and
  surprisal (−log2 p); contrast (mean gap across the lenses both it and the
  word that stood there have, and the lens with the largest gap); drift (the
  same against the mean of the last 12 words). The owner's notes called this
  "SEME-PRISM"; no piece of that name existed in the repo, so this round used
  the plain words. (Third round: it is now its own module under that name.)
  Unrated words say "unrated" and get no contrast or drift.
- **Trail.** Under each word of the text: its rank, its surprisal, or its
  in-play count.
- **Bookmarks** go into the OpenLoom export (`isBookmarked`,
  `bookmarkTitle`, `bookmarkedNodes`).
- **Motif "next" is thin in the index**: only 1,259 of 45,518 motifs have a
  listed successor across 1,553 type entries. Where none follows the matched
  motifs, the rung counts motifs that share a tale type with them instead,
  and says so. No model invents a motif.

## Third round (2026-12-20, folding in another AI's version)

The owner sent a zip from another AI (a fixture-driven SVG page with ES
modules, `seme-prism.js`, `openloom.js`, `layout.js`, a remote-engine
`shared/lm.js`, a motif-transitions build script, `PHASE0.md` and two
headless tests). It was read as data; nothing in it was run. What came in:

- **SEME-PRISM is its own module**, `loom/seme-prism.js` (classic script,
  `window.semePrism`). It holds the profile cache, contrast, drift, the lens
  family most apart, and surprisal. Taken from the zip: the idea of a named
  module and of ordering the field by contrast or drift. Left: its contrast
  (surprisal × the word's highest family score, which mixes a model number
  with a lexicon number), its drift (against the centroid of the candidates
  themselves, not the text), its zeros for unrated families and its 0.01
  floor for missing chances, all of which make up values.
- **Meaning by** (a new control on the meaning rung): lens score, SEME-PRISM
  contrast, or SEME-PRISM drift sets the angle, 210° to 150° clockwise over
  0 to the largest value in this field (shown at the "more" end). Colour is
  the lens family whose mean gap is largest; unrated words sit white at the
  bottom. The trail gains SEME-PRISM drift: under each word of the text, how
  far it sits from the 12 words before it.
- **Motif transitions are prebuilt** in `loom/motif-transitions.json` by
  `scripts/loom-motif-transitions.py`, from the ordered motif lists of both
  three-indexes TYPES (1,437 pairs) and stories/data.json (3,005 pairs),
  each source counted on its own. Motifs with a listed successor go from
  1,259 to 2,555. The motif rung says which source each count came from,
  and the fallback that counts motifs sharing a tale type reads both indexes'
  lists. `loom/folk.json` no longer carries `next`. The stories/tellings/
  texts are not used: they have no motif tags, and the matcher run over them
  finds mostly motifs their own types do not list (its guesses, not data).
  The zip's build script walked any JSON for arrays of motif-like strings,
  which would mis-read data.json's index lists; it was not used.
- The check workflow now rebuilds the folklore data and fails if the
  committed files differ, and the page check orders the meaning disk by
  contrast and drift at both sizes and after the real model run, failing if
  an unrated word takes a colour or a rated one takes a non-family colour.

Then, at the owner's word to make it comprehensive, every remaining idea
in the zip was weighed:

- **SEME-PRISM on the folklore rungs.** The zip gave motif, tale and arc
  entries lens profiles (made-up numbers in its fixture). Here a motif reads
  through the words of its gloss and a tale type through its title, from the
  lexicon. With "meaning by" set to contrast or drift, each entry takes the
  colour of the lens family most apart (white where no word is rated), and
  its detail gives the numbers: contrast against the motifs matched so far,
  or against the top-ranked type's title; drift against the last 12 words.
- **Contrast trail.** Under each word of the text: its SEME-PRISM contrast
  with the model's first pick at that slot (0 where the text took it).
- **Arc shape.** The zip labelled arc quarters "Rise, Descent, Turn, Rest"
  and cited Reagan et al. (2016). Here the happiness line (labMT, the
  lexicon that paper used) is set against its six shapes (rags to riches,
  riches to rags, man in a hole, Icarus, Cinderella, Oedipus) by Pearson
  correlation over the slots that have a value; the arc rung names the
  nearest two with their r, says when none fits (best r under 0.3), and says
  when the text is too short (under 16 rated slots). A fit to a template,
  and the page says so.
- **Where each branch stood.** The zip's tree nodes carried scale and slot.
  Each node of the saved tree now carries an extra `loom` object (outside
  OpenLoom's own fields, which stay as published): its slot, its rank and
  chance in its parent's field, and whether it is on the text.
- **PHASE0.md** is taken as a draft, with its measurement table left blank
  rather than filled with guesses, and the owner's stop kept.

Left out of the zip, and why: its page and layout (fixed-size cards and demo
numbers, where ours places every label from the real field); its OpenLoom
writer (its own "openloom-v1" shape, where ours uses OpenLoom's published
field names); its `shared/lm.js` (no model; entropy only over the entries it
was handed, so its "flat" test, entropy near log2 of the entry count, would
refuse honest even fields such as four motifs counted once each; ours tests
the model's full-vocabulary entropy instead); its `residualMass` (the word
rung here keeps punctuation and spaces as entries and the line already says
what share the undrawn tokens hold); its tests and deploy notes (they drive
its own DOM; the checks here cover the same ground on the real page). Its
idea of a remote engine that answers a context with a field is worth keeping
for the Mac mini, behind the same contract and guard, once there is a server
to test it against.
