# Clean Slide (style)

`id: clean-slide`

A minimal slide-in animation with no background logo, ported/refined for
the modular plugin system. Works with any component listed in
`targetComponents` (`single-person`, `two-person`).

## Files

- `style.global.js` — registers `apply`/`update`/`remove` under `clean-slide` in `window.ModularStyles`
- `style.css` — the animation/visual rules, reading the `--alt-N-*` / `--slot-*` CSS variables the browser source writes onto the slot frame

See [`plugins/styles/ADDING_NEW_STYLE.md`](../../ADDING_NEW_STYLE.md) for the full style-plugin contract.
