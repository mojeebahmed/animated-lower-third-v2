# Animated Lower Third v2 — Claude Context

## Project Purpose

A modular, plugin-based system for creating animated lower-third graphics in OBS Studio.
Built to run entirely from `file://` (no local server required).

Version 2 is a full rewrite of the original `legacy lower third/` system, making it
easy to add new **components** (control behaviour) and new **styles** (control animation)
without touching existing code.

---

## Entry Points

| File | Purpose |
|------|---------|
| `lower thirds/browser-source-modular.html` | OBS browser source — renders the graphic |
| `lower thirds/control-panel-modular.html` | Control panel — editing UI for operators |

Both run from disk via `file://` with no build step.

---

## Architecture Overview

```
Control Panel (file://...)
    ↓ BroadcastChannel "obs-lower-thirds-modular" (primary)
    ↓ localStorage relay  (fallback for OBS cross-process)
Browser Source (file://...)
```

### Core runtime (`core/js/`)

| File | Role |
|------|------|
| `modular-runtime.global.js` | **Heart of the system** — exposes `window.ModularRuntime` with 4 factories: `createStateStore`, `createEventBus`, `createPluginRegistry`, `createRendererHost` |
| `bootstrap-browser.js` | Boots browser source: loads plugins, mounts slots, sets up animation timing loop, handles incoming events |
| `control-panel-runtime-v4.js` | Global-scope shared handlers: main accordion/"Show More", tabs, themes, custom fonts, logo popup, import/export/reset. Per-slot memory-slot logic lives in each component's own `panel.global.js` |
| `control-panel-composition.global.js` | Builds slot layout: reads manifest+config, remaps panel HTML for slot numbers, injects into `#sortable` |
| `control-panel-panel-loader.global.js` | Loads each component's control panel script (deduplicates) |
| `browser-source-asset-loader.global.js` | Dynamically loads all plugin scripts from manifest, resolves `ModularBrowserAssetsReady` Promise |
| `control-panel-storage-utils.js` | Scoped localStorage layer + legacy key migration (`alt-1-name` → `slots.slot-1.settings.name`) |

### Plugin manifest

`plugins/plugins.manifest.js` is the single source of truth for which plugins exist:

```js
window.ModularPluginManifest = {
  components: ["single-person", "two-person"],
  styles: ["clean-slide", "original-style-1", "original-style-2", "original-style-3"]
};
```

### Plugin types

**Components** — control panel behaviour and DOM structure  
Path: `plugins/components/lower-thirds/<name>/`

```
component/
  render.global.js   ← implements { manifest, mount, update, unmount }
  render.css         ← layout only (no animation)
control-panel/
  panel.global.js    ← HTML template, registers in window.ModularPanels, and
                        defines `controllerFactory` (slot control logic, event
                        bus wiring) — see single-person/two-person for the
                        current pattern
  panel.css          ← component-specific control panel styles
README.md
```

**Styles** — animation and visual appearance  
Path: `plugins/styles/lower-thirds/<name>/`

```
style.global.js   ← implements { manifest, apply, update, remove }
style.css         ← visual rules / animation keyframes
README.md
```

### Adding a new component (checklist)

1. Create folder `plugins/components/lower-thirds/<my-component>/`
2. Implement `component/render.global.js` (`mount`, `update`, `unmount`)
3. Create `component/render.css` (layout only)
4. Create `control-panel/panel.global.js` (HTML template + metadata + `controllerFactory` for slot logic)
5. Add `"my-component"` to `plugins.manifest.js` → `components` array
6. Nothing else needs editing

### Adding a new style (checklist)

1. Create folder `plugins/styles/lower-thirds/<my-style>/`
2. Implement `style.global.js` (`apply`, `update`, `remove`)
3. Create `style.css` (visual rules)
4. Add `"my-style"` to `plugins.manifest.js` → `styles` array

---

## Communication

### BroadcastChannel (primary, same browser)
- Channel name: `"obs-lower-thirds-modular"`
- Control panel emits: `slot/update` with `{ slotId, patch }`
- Browser source emits: `slot/status`

### localStorage relay (fallback, cross-process OBS)
- Control panel writes: `lt_su_<slotId>` = `JSON|timestamp`
- Browser polls every 200 ms, deduplicates by timestamp

---

## Content Library

A shared, LT-independent list of reusable name/title entries, so LT slots
reference a library entry by ID instead of storing an independent text
snapshot. See `CHANGELOG.md`'s "Content Library" entry for the full
feature description and history.

- Data: `globals.library.entries` (JSON array of `{ id, type, name, info, createdAt, updatedAt }`).
- CRUD UI + module: `core/js/control-panel-library.global.js`, exposing `window.ControlPanelLibrary`.
- Per-slot reference shape is component-specific: single-person stores one `entryId` per memory slot (`.stored-entry-id`); two-person stores a `leftEntryId`/`rightEntryId` pair (`.stored-left-entry-id` / `.stored-right-entry-id`).
- The browser source resolves `entryId → {name, info}` against a synced copy of the library at render time (`bootstrap-browser.js`'s `syncLibrary()`), the same `storage`-event + poll pattern used for custom fonts — so a library edit reaches an already-visible LT without a `slot/update` event.
- Logo stays an LT-level setting, not part of a library entry.
- Each LT's picker supports "edit in place": loading or saving into a memory slot "binds" it, so further picker changes edit that slot's stored reference until a different slot is loaded/saved into, or the selection is cleared.

---

## CSS Architecture

| Layer | Scope | Files |
|-------|-------|-------|
| Shell | Browser source container | `core/css/modular-shell.css` |
| Framework / Control Panel UI | Shared panel chrome | `common/css/style-control_panel.css` |
| Utilities | Generic helpers | `common/css/shared-utilities.css` |
| Theme tokens | Visual appearance only | `common/css/themes/{dark,acri,rachni}/theme.css` |
| Component layout | Per-component DOM | `plugins/components/.../render.css` + `panel.css` |
| Style / Animation | Per-style visuals | `plugins/styles/.../style.css` |

**CSS variable routing for animations:**  
Browser source writes `--alt-N-*` CSS variables onto each slot frame.  
Style plugins read those variables — no inline styles in component HTML.

**Known CSS tech-debt:**  
- `common/css/style-control_panel.css` still contains some component-specific selectors (Phase 3 cleanup pending)
- `themes/rachni/theme.css` has 12 slot-specific ID selectors that should move to component CSS (Phase 4)

---

## Storage

Keys are scoped to avoid collisions across slots:

| Legacy (v1) | Scoped (v2) |
|-------------|-------------|
| `alt-1-name` | `slots.slot-1.settings.name` |
| `theme` | `globals.theme` |

`control-panel-storage-utils.js` reads scoped key first, falls back to legacy key.

---

## Known Issues

None currently open. The batch of issues found during initial modular
verification (preview window, Show More/tabs not opening, style
re-trigger, style-2's stray logo, memory slots missing number/fill
state) were all fixed — see [CHANGELOG.md](CHANGELOG.md) for the
individual fixes.

---

## Testing

Playwright integration tests in `/tests/`. Run with:

```bash
npm test
```

Tests cover: initialisation, controls, persistence, timing, storage migration, live updates.

---

## What to Ignore

- `legacy lower third/` — original monolithic system, kept for reference only
- `*.legacy` files — archived CSS from early prototype
- `core/js/bootstrap-control.js`, `event-bus.js`, `plugin-registry.js`, `renderer-host.js`, `state-store.js` — these were deleted/superseded by `modular-runtime.global.js`

---

## Key Conventions

- All plugin scripts use `window.*` globals (no ES modules) — required for `file://` compatibility
- Script load order in HTML matters — manifest before asset loader, runtime before bootstrap
- `.storable` class on inputs in the control panel automatically persists to localStorage
- Slot IDs follow the pattern `slot-1`, `slot-2`, etc.; CSS IDs use `alt-1`, `alt-2`
- `render.css` / `style.css` contain layout and animation **only** — no control panel rules
- `panel.css` contains control panel rules **only** — no browser-source rules
