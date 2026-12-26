# FEELHOSE always-on reader

`/feelhose/` reads Bluesky only while someone has it open, and forgets everything
when the tab closes. This reader runs all the time on the Mac mini and keeps the
history, so the page can open with the last day and week already drawn.

## How it fits together

- The page still reads Bluesky itself for the live minute. Nothing about the live
  view depends on the Mac mini.
- The reader scores the same stream with the site's own `shared/lenses.js` and
  `prism/lex.txt` (fetched from opposite.city at start, so the numbers match the
  page) and keeps one row per minute: the mean of every rated word on each lens,
  plus how many posts and words went in. No posts, words, names or accounts.
- Every 5 minutes it replaces the `main` branch of the public repository
  `Oppositecity/feelhose-data` with one commit holding `minutes.json` (last 24
  hours, per minute) and `hours.json` (every hour since it started). The branch
  never grows a history of its own.
- The page fetches those two files from `raw.githubusercontent.com` when it opens.
  The home machine is never reached from the web, and if it goes down the page
  carries on live with a gap in the stored line.
- If the reader stops for a while, it picks up where it left off: Jetstream
  replays the missed stretch from a cursor, and posts already counted are skipped.

On the Mac mini everything lives in `~/.feelhose/`: the reader, the deploy key,
`state.json`, and `store/` (one file per day of per-minute rows, and
`hours.ndjson`). The store is the real record; the data repository is a view of it.

## Setting it up

1. On github.com, signed in as Oppositecity, make a new **public** repository
   `Oppositecity/feelhose-data` with "Add README" on (the reader needs a `main`
   branch to replace).
2. On the Mac mini, check `node -v` prints 22 or newer. If not, install the LTS
   from https://nodejs.org. `git --version` must work too (`xcode-select --install`
   if it doesn't).
3. Run the installer (from main once this is merged; until then add
   `FEELHOSE_REF=feelhose-always-on` before `bash`):
   `curl -fsSL --retry 5 --retry-all-errors https://raw.githubusercontent.com/Oppositecity/oppositecity.github.io/main/scripts/feelhose-reader/install.sh | bash`
   The first time, it makes a deploy key in `~/.feelhose/deploy_key`, prints its
   public half and stops.
4. Add that public key at
   https://github.com/Oppositecity/feelhose-data/settings/keys/new with "Allow
   write access" ticked. The key can write to that one repository and nothing
   else: not the site, not the account.
5. Run the installer again. It checks the key can write, then starts the reader.
6. `tail -f ~/Library/Logs/feelhose-reader.log` should show "published" within
   about 5 minutes, and https://github.com/Oppositecity/feelhose-data should hold
   the two files.

A fine-grained token in `~/.feelhose/token` (Contents read and write on
feelhose-data only) still works instead of the key; the reader uses the key when
there is one.

The installer runs the reader under launchd with `KeepAlive` (restarted if it
stops, started again at login) inside `caffeinate -i` (no idle sleep while it runs).
It needs the Mac mini's user to be logged in, which it already is for the Claude app.

## A copy on Tangled

The reader can push the same commit to a Tangled repository as well, with the same
deploy key. Make the repository on tangled.org (for example
`oppositecity.bsky.social/feelhose-data`), add `~/.feelhose/deploy_key.pub` to that
Tangled account's SSH keys, then run the installer with the repository named:
`curl -fsSL --retry 5 --retry-all-errors …/install.sh | FEELHOSE_TANGLED=oppositecity.bsky.social/feelhose-data bash`
It is remembered in `~/.feelhose/tangled`. If Tangled can't be reached, the reader logs
it and carries on with GitHub.

## Day to day

- Update the reader: run the installer again.
- Stop it: `launchctl bootout gui/$(id -u)/city.opposite.feelhose`
- Try it without publishing: `node ~/.feelhose/reader.mjs --dry` writes to `~/.feelhose/out/`.
- Moving it to another machine: copy `~/.feelhose/` and run the installer there. Any
  always-on computer with Node 22 works the same way.
