# Animated Lower Thirds (v2 — Modular)

A dockable control panel that drives animated lower-third graphics in an
OBS browser source. Runs entirely from `file://` — no local server, no
build step.

## Origin

This project builds on two community tools shared on the OBS forums:
[Lower Thirds in HTML/CSS](https://obsproject.com/forum/resources/lower-thirds-in-html-css.928/)
and [Animated Lower Thirds with Control Panel](https://obsproject.com/forum/resources/animated-lower-thirds-with-control-panel.922/)
by noeal-dac. That original implementation is kept, unmodified, in
[`legacy lower third/`](legacy%20lower%20third/) for anyone who wants the
simpler single-file version or to compare behavior.

**v2 is a from-scratch, modular rewrite** of the same idea: same
`file://` + BroadcastChannel approach, but rebuilt around a plugin
architecture so a new lower-third design or a new animation style can be
added without touching any existing code. See [CHANGELOG.md](CHANGELOG.md)
for what's changed since the rewrite began.

## Quick Start

1. Open [`lower thirds/control-panel-modular.html`](lower%20thirds/control-panel-modular.html)
   in a browser — this is the editing UI you keep open while streaming.
2. Add [`lower thirds/browser-source-modular.html`](lower%20thirds/browser-source-modular.html)
   as an OBS Browser Source — this is what renders on stream.
3. Edit a lower third's settings in the control panel and confirm it
   updates live in the browser source.

The two pages sync over `BroadcastChannel` (same-browser, primary) with a
`localStorage` polling fallback (for OBS's separate browser-source
process). No server, no internet connection required.

> **macOS note:** OBS doesn't support docked browser panels on macOS the
> way it does on Windows — open the control panel in a regular browser
> window instead.

## Using It

- **Lower thirds (LTs):** two independent slots ship by default, LT1
  (single-person) and LT2 (two-person). Each has its own style,
  position, timing, and animation settings.
- **Content Library:** rather than typing a name/title directly into an
  LT, you maintain a shared list of people (name + title) in the
  collapsible "Content Library" section above the LT panels, and each LT
  picks who it's currently showing from a dropdown. Editing an entry
  there updates it everywhere it's selected; deleting one clears any LT
  slot that referenced it. Each LT also has quick "add" (+) and inline
  "edit" (pencil) shortcuts so you don't have to leave the LT to manage
  the library.
- **Memory slots:** each LT has 10 slots for quickly recalling a
  previously-used library entry (or entry pair, for LT2) — click an empty
  slot to save the current selection into it, click a filled slot to load
  it back, hold to delete it.
- **Logo, theme, fonts:** configured per LT (logo) or globally (theme,
  custom fonts) under each panel's settings and the global settings
  section.

## Timing: How the Animation Lifecycle Works

Both the Main Settings section ("Global Times") and each LT's own settings
grid have the same three timing fields, plus two related checkboxes. A
per-LT field always wins when it has a value; leaving it blank falls back
to the matching global field:

| Field | What it controls | Global fallback? |
|---|---|---|
| **In-out** (`animation-time`) | Duration of the entry/exit transition animation. | ✅ Falls back to the global in-out time when a slot's own field is empty. |
| **Active** (`active-time`) | How long the LT stays visible once triggered, before automatically animating back out. | ✅ Falls back to the global active time. |
| **Inactive** (`inactive-time`) | How long to wait, once hidden, before the LT is eligible to trigger again. | ✅ Falls back to the global inactive time. |
| **Lock active** (padlock icon) | Forces active time to stay indefinite (never auto-hides) while checked. | Per-LT only — no global equivalent. |
| **One-shot** (icon next to inactive time) | Once the LT auto-hides, turns its own on/off switch off entirely instead of waiting to trigger again. | Per-LT only, independent of the global one-shot checkbox — see note below. |

**One-shot is intentionally not a fallback field.** Unlike the three time
values, the global and per-LT one-shot checkboxes are two separate,
independent toggles — checking global one-shot does not force it on for
every LT, and each LT's own checkbox is the only thing that controls its
own one-shot behavior. This differs from the in-out/active/inactive
pattern on purpose (there's no natural "inherit" behavior for an on/off
switch the way there is for a numeric field defaulting to empty), and is
documented here rather than silently inconsistent.

**"Custom times" is not an on/off switch.** Each LT's little clock-shaped
accordion ("Custom Times") is only a disclosure — it opens/closes the
per-slot timing fields for editing and shows a lit icon when any of them
have a value, a lock, or one-shot set. There's no separate boolean
"override enabled" flag: as soon as you type a value into a per-LT field,
it's used instead of the global one; clearing it back to empty reverts to
inheriting the global value.

**Putting it together, the lifecycle is:**

1. Something triggers the LT (an autotrigger event, or a manual toggle).
2. It animates in over **in-out** seconds.
3. It stays fully visible for **active** seconds (or indefinitely if
   **lock active** is checked).
4. It animates out over **in-out** seconds again.
5. It waits **inactive** seconds before it's eligible to trigger again —
   unless **one-shot** is checked, in which case it instead turns its own
   on/off switch off, and won't trigger again until you turn that switch
   back on yourself.

## For End Users: What You Actually Need

If you just want to run this (not develop it), you only need these
folders/files from the repository:

```
lower thirds/     ← the two HTML entry points you open/add as a source
core/             ← runtime JS/CSS the entry points load
common/           ← shared CSS (framework, themes, utilities)
plugins/          ← the component and style plugins
vendor/           ← bundled third-party JS (jQuery, jQuery UI, jscolor)
logos/            ← default logo images
LICENSE
```

Everything else at the repository root (`tests/`, `package.json`,
`playwright.config.js`, `node_modules/`, `CLAUDE.md`, this README, the
changelog, `.claude/`) is development tooling or documentation — safe to
ignore for day-to-day use, and safe to delete from a copy you're just
running. `legacy lower third/` is the older, single-file version — grab
that folder instead if you specifically want the pre-rewrite tool.

## Architecture

```
Control Panel (file://...)
    ↓ BroadcastChannel "obs-lower-thirds-modular"  (primary)
    ↓ localStorage relay                            (fallback, cross-process OBS)
Browser Source (file://...)
```

| Layer | Location | Role |
|---|---|---|
| Runtime | `core/js/modular-runtime.global.js` | State store, event bus, plugin registry, renderer host |
| Browser source bootstrap | `core/js/bootstrap-browser.js` | Loads plugins, mounts slots, animation timing, incoming events |
| Control panel runtime | `core/js/control-panel-runtime-v4.js` and related `core/js/*.js` | Shared handlers (accordions/tabs, themes, fonts, import/export), storage utilities |
| Plugin manifest | `plugins/plugins.manifest.js` | Single source of truth for which components/styles are active |
| Components | `plugins/components/lower-thirds/*` | A lower-third *design*: DOM structure + control-panel behavior |
| Styles | `plugins/styles/lower-thirds/*` | A lower-third's *animation and appearance* |

### CSS layering

| Layer | Scope | Files |
|---|---|---|
| Shell | Browser-source container | `core/css/modular-shell.css` |
| Control panel framework | Shared panel chrome | `common/css/style-control_panel.css` |
| Utilities | Generic helpers | `common/css/shared-utilities.css` |
| Theme tokens | Visual appearance only | `common/css/themes/{dark,acri,rachni}/theme.css` |
| Component layout | Per-component DOM | `plugins/.../<component>/component/render.css` + `control-panel/panel.css` |
| Style / animation | Per-style visuals | `plugins/.../<style>/style.css` |

`render.css`/`panel.css` are layout-only; visual/animation rules live in
style plugins, which read `--alt-N-*` CSS variables the browser source
writes onto each slot frame — no inline styles in component HTML.

### Storage

Settings are scoped per slot/global to avoid collisions:
`slots.slot-N.settings.<key>` and `globals.<key>`. Legacy flat keys
(`alt-1-name`, `theme`, …) are auto-migrated on load — see
`core/js/control-panel-storage-utils.js`.

## Modular Design: Adding Plugins

The whole point of the rewrite is that adding a new lower-third design or
a new animation style shouldn't require editing anything that already
exists. See [`plugins/README.md`](plugins/README.md) for an overview, and:

- **New component** (a new lower-third design — e.g. a 3-person layout,
  a ticker): [`plugins/components/ADDING_NEW_COMPONENT.md`](plugins/components/ADDING_NEW_COMPONENT.md)
- **New style** (new animation/appearance for existing components):
  [`plugins/styles/ADDING_NEW_STYLE.md`](plugins/styles/ADDING_NEW_STYLE.md)

In both cases: build the plugin in its own folder, add its ID to
`plugins/plugins.manifest.js`, and nothing else needs editing — the entry
point HTML files never need a new `<script>` tag for a standard plugin.

## Development

```bash
npm install       # installs the Playwright test runner (dev-only)
npm test          # run the full test suite
npm run test:ui   # interactive test runner
```

Tests live in `tests/` (Playwright, covering initialization, controls,
persistence, timing, storage migration, and live control-panel ↔
browser-source updates) and serve the app via a local static server —
this is purely a development convenience; the app itself never needs one.

`CLAUDE.md` holds project context/conventions for AI-assisted development
in this repo; ignore it if that's not relevant to you.

## License

MIT. See [LICENSE](LICENSE). Original credit to noeal-dac and the OBS
forum contributors listed above.
