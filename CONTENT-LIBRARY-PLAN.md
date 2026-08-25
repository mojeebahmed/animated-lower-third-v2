# Content Library — Design Plan

Status: **planning, not yet implemented**
Scope decided with the user (2026-08-25):
- Library-only: an LT slot always references a library entry — no more typing a name/info directly into an LT that gets snapshotted independently.
- Quick-add / quick-edit: a shortcut button on the LT panel jumps into the library UI (pre-filled for edit, blank for add) rather than duplicating an editing UI on the LT itself.
- Fresh start: no migration of existing per-LT memory slot text. This is a from-scratch data model.

---

## 1. Data model

A new global, LT-independent store: **the library**.

```js
// localStorage key: globals.library.entries  (JSON array)
[
  {
    id: "lib-1",                 // stable id, never reused
    type: "person",              // extensible: "marquee", etc. later
    name: "Jane Doe",
    info: "Creative Director",
    logo: "",                    // optional, data URL or path — same as today's per-slot logo
    createdAt: 1735000000000,
    updatedAt: 1735000000000
  },
  { id: "lib-2", type: "person", name: "John Smith", info: "Lead Engineer", logo: "", ... }
]
```

Design choices:
- **`type` field from day one**, even though `person` is the only value now. This is what lets a future "marquee text" or other content type live in the same library/list UI without a schema break. Each `type` defines its own field set (`person` → name/info/logo; `marquee` → text/speed, etc.) — the library UI renders fields based on `type`.
- **Flat array, not per-LT.** One list, shared by both LT1 and LT2 (and any future LT). This is the entire point of the feature.
- IDs are strings (`lib-<n>` or a short random id) so slot references (`entryId`) are stable even if entries get reordered or the list is edited elsewhere.

### Per-slot reference (replaces today's memory-slot text snapshot)

Today: `alt-1-slot-N` stores raw text (`stored-name`, `stored-info`, …) independently per LT.

New: each LT's slot stores **references** into the library instead of raw text.

```js
// single-person: slot references one entry
// localStorage key: slots.slot-1.memorySlots  (JSON array, index = slot number - 1)
[
  { entryId: "lib-1" },   // slot 1
  { entryId: null },      // slot 2, empty
  ...
]

// two-person: slot references two entries (left + right)
// localStorage key: slots.slot-2.memorySlots
[
  { leftEntryId: "lib-1", rightEntryId: "lib-2" },  // slot 1
  { leftEntryId: null,    rightEntryId: null },     // slot 2, empty
  ...
]
```

This is exactly the "component contract" difference you'd expect: single-person's slot shape has 1 reference, two-person's has 2. Each component defines its own slot-reference shape, same way each component already defines its own settings shape today.

**What actually renders on an LT** at any moment = "whichever entry is currently *active* on this LT" (not necessarily loaded from a slot — see below), resolved live against the library. If you edit "Jane Doe"'s title in the library, every LT currently showing her (or with her assigned to a slot) reflects the new title without you touching that LT.

### What happens to the "current LT text" concept?

Since typing is gone, an LT's "active content" becomes: *which library entry (or pair, for two-person) is currently selected*. This is a small but real behavior change: today `alt-1-name`/`alt-1-info` are free-text inputs; going forward they become **read-only display of the currently-selected library entry**, with a dropdown (or the existing memory-slot UI repurposed as the picker) to change the selection. Typing is fully replaced by selecting.

---

## 2. UI/UX

### 2a. The Library panel (new)

A new top-level section, structurally similar to today's "Show More" global panel — I'd put it as its own entry in the Global "Show More" tabs (a 4th tab: **Appearance / Customs / System / Library**) rather than a brand new accordion, since it's global-scope like the other three and that keeps the "Show More" fix from last session doing double duty as the entry point.

Contents:
- A scrollable list of entries (reuse the existing "memory slot list" visual language — a compact list item per entry, since operators already know that pattern from today's slots)
- Each row: name, info preview, edit icon, delete icon (with the existing hold-to-delete gesture, or a simple click since this isn't a hot/live-triggered surface like the LT slots are)
- An "Add new" row/button at the top or bottom, opening a small inline form (name, info, logo) — not a modal, to stay consistent with the rest of this app's dockable-panel style and the "no popups where avoidable" feel of the existing UI (the one exception being the existing logo-upload popup, which entries can reuse as-is for the logo field)

### 2b. Per-LT slot picker (replaces free-text name/info entry)

Each LT keeps its existing 10-slot row (same visual slot-number/filled/selected language you already have), but:
- **Assigning a slot** = open a small dropdown/searchable-select of library entries (or entry-pairs for two-person: two side-by-side selects, left/right) and pick one — no typing.
- **Loading a slot** = same gesture as today (click/mousedown-mouseup) — this doesn't change, since it's independent from the library rework.
- **Quick-add/quick-edit button**: a small "+" next to the slot picker's dropdown (add) and a "✎" shown once a slot has an entry assigned (edit). Both jump to the Library tab, scrolled/focused to either a blank add-form or the assigned entry's edit-form. This is a navigation shortcut into the *same* library UI from 2a — not a second editing surface, so there's exactly one place that mutates library data.

### 2c. Two-person specifics

Two-person's slot picker needs two selects (left entry / right entry) instead of one. The existing right-side fields (`alt-2-right-name`, `alt-2-right-info`) become read-only displays of the right-selected entry, mirroring the left side.

---

## 3. Sync: control panel → browser source

No new transport needed — this reuses the existing BroadcastChannel (`obs-lower-thirds-modular`) + localStorage-relay pattern already in place for `slot/update`, and the same pattern I just used for custom fonts (`storage` event + poll fallback) for the library data itself, since:
- The **library entries** need to reach the browser source too, because rendering needs the resolved name/info/logo — but the browser source should resolve `entryId → {name, info, logo}` itself (mirrors how it already resolves `styleId → style plugin`), not have the control panel resolve it and send flat text. This keeps the "browser source is the renderer, control panel is the editor" boundary clean, matches the existing architecture, and means a library edit propagates to an already-visible LT without needing a slot/update event at all — the browser source just re-reads the library on `storage`/poll and re-renders.
- Concretely: `bootstrap-browser.js` gains a `syncLibrary()` alongside the new `syncCustomFonts()`, called on load + on `storage` events for `globals.library.entries` + poll fallback. The render path resolves the LT's active `entryId` against the synced library at render time, not at slot-update time.

---

## 4. Component contract changes

This does touch the plugin contract, since "what a slot stores" changes shape per component:
- `component/render.global.js`'s `mount`/`update` currently take `settings` with raw `name`/`info` (and `rightName`/`rightInfo` for two-person). Going forward they'd take the **resolved** entry data (still just `name`/`info`/`logo` — the component doesn't need to know about `entryId` at all, resolution happens before mount/update is called). So actually **no component contract break** — the resolution step sits between "read slot's entryId(s)" and "call component.mount/update", which is bootstrap-browser.js's job, not the component's. This is good: it means adding a 3rd component later still only needs to define its own slot-reference shape (1 entry? 2? something else?) and nothing else changes.
- Control-panel side: `panel.global.js` HTML templates for the memory-slot row and the name/info fields need reworking (dropdown instead of text input), and each component's `control-panel-modular.global.js` needs its slot-picker logic (analogous to today's `checkSlotsLocal`/`bindMemorySlotsLocal`, but resolving/writing `entryId` instead of raw text).

---

## 5. Phased build order

Doing this as one big change is risky to verify. I'd split it:

1. **Library data + CRUD UI only** (no LT integration yet). Ship the Library tab, add/edit/delete entries, persisted to `globals.library.entries`. Fully testable in isolation — no existing behavior touched.
2. **Browser source resolution.** `syncLibrary()` + render-time `entryId → data` resolution, but LTs still driven by today's free-typed settings in parallel (dead code path, not yet wired to the UI) — this de-risks the sync/resolve logic before touching the control panel's slot UI.
3. **Single-person slot picker rework.** Replace single-person's free-text name/info entry + memory slots with the library-reference picker. This is the first component to lose free-typing — smallest surface area to verify end-to-end (control panel picker → storage → browser source render).
4. **Two-person slot picker rework.** Same as (3) but with the left/right pair shape — done second since it's strictly more complex (two selects, two resolved entries).
5. **Quick-add/quick-edit shortcut.** Wire the "+"/"✎" buttons once both components' pickers exist, since it needs to know which component's picker triggered it (to know whether to return focus to a single slot or a left/right pair).
6. **Remove now-dead code**: old `checkSlotsLocal`/free-text memory-slot save logic, old `alt-N-name`/`alt-N-info` input persistence, etc.
7. **Test restructure for memory slots** (per our earlier conversation) — write the generic per-component contract tests fresh at this point, against final behavior, rather than before.

Each phase should land as its own commit with the full suite green, same discipline as the last few fixes.

---

## 6. Open questions for you before I start

1. **Library tab location** — 4th tab in the existing global "Show More" panel (my suggestion above), or its own separate top-level accordion? The Show More panel is already a bit dense (Appearance/Customs/System).
2. **Entry logo**: should each library entry carry its own logo (reused across every LT it's assigned to), replacing today's per-slot logo upload — or should logo stay a per-LT/per-slot thing, independent of the library entry? (I'd lean toward "logo belongs to the entry" for consistency with "name/info belongs to the entry," but it does mean today's separate per-slot logo upload UI goes away.)
3. **Empty/no-selection state**: if an LT slot has no entry assigned (or the assigned entry gets deleted from the library later), what should the LT show — blank/hidden, or a placeholder like "— no entry selected —"? This affects the master-switch/`shouldShow` logic in `bootstrap-browser.js`.
