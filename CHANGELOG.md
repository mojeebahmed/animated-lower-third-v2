# Changelog

All notable changes to this project are documented here. Dates are in
`YYYY-MM-DD` format.

## Background

This project began as [Animated Lower Thirds with Control Panel](https://obsproject.com/forum/resources/animated-lower-thirds-with-control-panel.922/)
by noeal-dac, itself building on [Lower Thirds in HTML/CSS](https://obsproject.com/forum/forum/resources/lower-thirds-in-html-css.928/).
That original, monolithic implementation is preserved unmodified in
[`legacy lower third/`](legacy%20lower%20third/) — see its own
[README](legacy%20lower%20third/README.md) for its history and credits.

**v2** is a from-scratch, modular rewrite of the same idea: a dockable
control panel driving animated lower-third graphics in an OBS browser
source, running entirely from `file://` with no local server. The goal of
the rewrite was to make it possible to add a new lower-third *design*
(a "component" — how many people it shows, what fields it has) or a new
*animation style* without touching any existing code — see
[README.md](README.md) for the architecture and how the plugin system
works.

## [Unreleased]

### Added
- **Content Library**: a shared, LT-independent list of reusable
  name/title entries. Each lower third's memory slots now reference a
  library entry by ID instead of storing an independent text snapshot —
  editing an entry in the Library updates every LT/slot referencing it
  live; deleting one empties any slot that referenced it.
  - Standalone collapsible "Content Library" section, above the LT panels,
    with add/edit/hold-to-delete entry management.
  - Single-person (LT1): one entry picker replaces free-typed name/info;
    disabled display fields show the resolved entry; a blank
    "— Select —" option and a separate clear button both empty the
    selection.
  - Two-person (LT2): independent left/right entry pickers; the same
    entry can be assigned to both sides.
  - Quick-add / quick-edit shortcuts directly on each LT: a "+" opens the
    Library's add form; a pencil icon enables inline editing of the
    selected entry's fields in place, saving back to the shared entry.
  - Browser source resolves `entryId → {name, info}` against the synced
    library at render time (same `storage`-event + poll pattern used for
    custom fonts), so a library edit reaches an already-visible LT
    without a slot update.
- Generic per-component memory-slot contract test suite
  (`tests/05-memory-slots.spec.js`), parametrized across single- and
  two-person instead of duplicating the same assertions per component.

### Fixed
- Custom fonts selected in the control panel were never actually applied
  in the browser source (only saved) — the browser source now syncs and
  loads them.
- The "Show More" / settings-tabs accordion and preview toggle were
  unreachable by real clicks (only programmatic events worked).
- Style changes didn't re-trigger the entry animation until the LT was
  toggled off and on.
- Style 2 incorrectly showed the logo image, which that style was never
  designed to display.
- Memory slots didn't show their slot number or whether they were filled.
- Uploading a logo image from outside the bundled `logos/` folder failed
  to apply, due to a path-resolution bug.

### Removed
- The per-memory-slot "custom logo" snapshot: testing showed it never
  actually worked (a logo change on one slot silently applied to all
  slots of that LT), so it has always been an LT-level setting in
  practice. The setting now lives explicitly at the LT level, and the
  associated dead per-slot code was removed.
- Dead code left over from before the single/two-person component split
  and the Content Library rework: a copy-pasted, permanently-hidden
  "right person" input block in the single-person panel; unused
  free-text "find next memory slot" helpers superseded by each
  component's own entryId-based logic; orphaned archived CSS files and
  an unused per-plugin theme override never wired into the theme system.

## v2.0.0 — Initial modular rewrite

The original single-file/monolithic control panel and browser source
(preserved in `legacy lower third/`) were rebuilt around a plugin
architecture:

- `core/js/modular-runtime.global.js` — the shared runtime: a state
  store, an event bus (BroadcastChannel + localStorage relay for
  cross-process OBS sync), a plugin registry, and a renderer host.
- **Components** (`plugins/components/lower-thirds/*`) — control panel
  behavior and DOM structure for a lower-third *design*. Shipped with
  `single-person` and `two-person`, mirroring the legacy version's
  layouts but each fully self-contained and addable without touching
  existing code.
- **Styles** (`plugins/styles/lower-thirds/*`) — animation and visual
  appearance, decoupled from component layout via CSS custom properties.
  Shipped with `clean-slide` and the three `original-style-*` styles
  ported from the legacy CSS.
- A single manifest (`plugins/plugins.manifest.js`) as the source of
  truth for which components and styles are active.
- Scoped localStorage keys (`slots.slot-N.settings.*`, `globals.*`) with
  automatic migration from the legacy flat key scheme (`alt-1-name`,
  `theme`, etc.), so existing saved settings carry over.
- A Playwright test suite (`tests/`) covering initialization, controls,
  persistence, timing, storage migration, and live updates between the
  control panel and browser source.

**Intentionally deferred, not missing:**
- Legacy's 4-slot layout became v2's 2-slot layout by design — the
  original 4 slots were really 2 different lower-third *types*
  (single-person vs. two-person duplicated); v2 models that as two
  distinct components instead of hard-coding four slots.
- OBS hotkey binding (present in legacy) was deferred until the
  single- and two-person components were solid, rather than built
  against a still-moving control panel.
