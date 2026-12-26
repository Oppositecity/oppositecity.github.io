# Exit ramp

A game and a real way out of Facebook, Instagram, Threads and WhatsApp, live at https://opposite.city/exit-ramp/

Full-screen game. Five floors of Meta, one per real step: ask for your file, load it, find your people, move your posts, walk out.

- `js/game.js` raycaster, floors, clones, the Founder
- `js/meta.js` reads the Meta "Download your information" export (JSON) in the browser, streaming the zip
- `js/atp.js` atproto OAuth sign-in, lookups, follows, posts, seats and walkouts, counts via Constellation
- `js/app.js` the title, the in-game phone with the five real steps, toasts
- `fonts/` Silkscreen and Inter, self-hosted (SIL OFL)
- `vendor/` bundled `@atproto/oauth-client-browser` 0.6.1 and `@zip.js/zip.js` 2.x (esbuild, ESM)
- `lexicons/` the two record types: `city.opposite.exitramp.seat`, `city.opposite.exitramp.walkout`

Add `?debug` to the URL to expose the game on `window.__er` for testing.
