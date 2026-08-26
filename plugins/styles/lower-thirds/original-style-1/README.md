# Original Style 1

`id: original-style-1`

One of the three original animation styles ported from the legacy
(pre-rewrite) implementation in `legacy lower third/`. Works with any
component listed in `targetComponents` (`single-person`, `two-person`).

## Files

- `style.global.js` — registers `apply`/`update`/`remove` under `original-style-1` in `window.ModularStyles`
- `style.css` — the animation/visual rules, reading the `--alt-N-*` / `--slot-*` CSS variables the browser source writes onto the slot frame

See [`plugins/styles/ADDING_NEW_STYLE.md`](../../ADDING_NEW_STYLE.md) for the full style-plugin contract.
