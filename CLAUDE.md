# Games made with kids — conventions

Browser games a parent builds with their children (Czech-speaking, primary
school). Served as a static site on GitHub Pages from `main`, repo root. No
build step, no npm, no bundler: every page must work when served as plain files.

## Layout

- One game = one folder `<slug>/index.html` (lowercase, dashes, no diacritics).
  Prefer a single self-contained HTML file; put images/sounds next to it in the
  same folder if needed.
- `spolecne/` — shared code every game loads. Keep its public API stable; games
  are not updated in lockstep.
- `seznam-her.js` — the landing page's list. A game is not finished until it is
  listed here.
- `_sablona/` — minimal example game showing the shared API. Start new games by
  copying it.

## Every game must

1. Load the shared scripts in `<head>`, before the game's own script:
   ```html
   <script src="../spolecne/hrac.js"></script>
   <script src="../spolecne/rekordy.js"></script>
   ```
   This alone gives the "← Všechny hry · Hraje: X · změnit" badge and asks for a
   nickname on first visit. Position: `data-odznak="dole|nahore|zadny"` on the
   hrac.js tag, or put `<span data-hrac-odznak></span>` where it should render.
2. Save results with `Rekordy.uloz('<slug>/<what>', number, { mensi: true })`
   (`mensi: true` when lower wins, e.g. time). One best entry per player.
3. Re-read records on `addEventListener('hrac-zmena', …)` — the player can switch
   mid-game.
4. UI text in Czech.

Keyboard: the name dialog stops key events from reaching `window`, so a game's
global `keydown` listener does not fire while the kid types a name.

## Shared API (spolecne/)

- `Hrac.jmeno()`, `await Hrac.zajisti()`, `await Hrac.zeptej()`, `Hrac.hraci()`,
  event `hrac-zmena`.
- `await Rekordy.uloz(key, value, {mensi})` → `{novyOsobni, predchozi, poradi}`;
  `await Rekordy.top(key, n)`; `await Rekordy.osobni(key)`;
  `await Rekordy.tabulka(key, element, {pocet, jednotka, desetin})`.
- All record calls are async on purpose: storage is browser-local today
  (`localStorage`, keys `hry:*`) and is meant to be swapped for a shared backend
  via `Rekordy.pouzij({nacti, pridej})` without touching games.

## Privacy (public repo, children)

- Never commit full names, photos, school name, or anything identifying a child.
  Nicknames only, including `autori` in `seznam-her.js`.
- Do not add analytics, ads, or any network call that sends player data, and do
  not wire up a backend without the parent asking for it.

## Before committing

```
python3 nastroje/kontrola.py
```

Then open the game through `python3 -m http.server 8770` (or the `hry` entry in
`.claude/launch.json`) and play it once: start, finish, check the record shows on
the landing page.
