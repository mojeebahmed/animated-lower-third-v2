# Content Library — Design Plan

Status: **All phases (1–7) implemented:** library data + CRUD UI; browser
source resolution; single-person and two-person slot pickers; quick-add/edit;
dead-code cleanup; generic per-component memory-slot contract tests.

Scope decided with the user (2026-08-25):
- **Library-only.** An LT slot always references a library entry — no more typing a name/info directly into an LT that gets snapshotted independently.
- **Quick-add / quick-edit.** A shortcut button on the LT panel jumps into the library UI (pre-filled for edit, blank for add) rather than duplicating an editing UI on the LT itself.
- **Fresh start.** No migration of existing per-LT memory slot text. From-scratch data model.
- **Logo stays LT-level**, not part of a library entry. Confirmed by testing: the existing per-slot "custom logo" snapshot never actually worked (it only ever got *cleared* on delete, never saved/restored — removed in a prior cleanup pass), so logo has always been an LT-level setting in practice. The library entry has no logo field.
- **Library section: its own standalone collapsible**, sitting above the LT panels (sibling to "Main settings" and the LT panels, not folded into either).
- **Deletion/edit propagation:** editing a library entry updates every LT showing it live; deleting an assigned entry empties the slot that referenced it.
- **Two-person duplicate entries allowed:** the same library entry can be assigned to both the left and right side of one slot — no restriction.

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
    createdAt: 1735000000000,
    updatedAt: 1735000000000
  },
  { id: "lib-2", type: "person", name: "John Smith", info: "Lead Engineer", ... }
]
```

Design choices:
- **`type` field from day one**, even though `person` is the only value now. This is what lets a future "marquee text" or other content type live in the same library/list UI without a schema break. Each `type` defines its own field set (`person` → name/info; `marquee` → text/speed, etc.) — the library UI renders fields based on `type`.
- **Flat array, not per-LT.** One list, shared by both LT1 and LT2 (and any future LT). This is the entire point of the feature.
- **No logo field** — logo stays an LT-level setting (`alt-N-logo-preview`/`alt-N-logo-default`, unchanged from today).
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

This is exactly the "component contract" difference you'd expect: single-person's slot shape has 1 reference, two-person's has 2 (and duplicates, e.g. `leftEntryId === rightEntryId`, are explicitly allowed). Each component defines its own slot-reference shape, same way each component already defines its own settings shape today.

**What actually renders on an LT** at any moment = "whichever entry is currently *active* on this LT," resolved live against the library. If you edit "Jane Doe"'s title in the library, every LT currently showing her (or with her assigned to a slot) reflects the new title without you touching that LT.

**Deletion:** if a library entry referenced by a slot is deleted, that slot's `entryId` (or `leftEntryId`/`rightEntryId`) resolves to nothing at render time — the slot goes back to empty, and the LT shows nothing for that side (see §4 for the empty/no-selection render rule).

### What happens to the "current LT text" concept?

Since typing is gone, an LT's "active content" becomes: *which library entry (or pair, for two-person) is currently selected*. `alt-1-name`/`alt-1-info` (and `alt-2-right-name`/`alt-2-right-info`) become **read-only displays of the currently-selected library entry**, with a dropdown (or the existing memory-slot UI repurposed as the picker) to change the selection. Typing is fully replaced by selecting.

---

## 2. UI/UX

### 2a. The Library section (new, standalone)

A new collapsible section, structurally similar to "Main settings," placed above the LT panels (sibling to Main settings, sibling to the LT panels — not nested inside either).

Contents:
- A scrollable list of entries (reuse the existing "memory slot list" visual language — a compact list item per entry, since operators already know that pattern from today's slots)
- Each row: name, info preview, edit icon, delete icon (with the existing hold-to-delete gesture, or a simple click since this isn't a hot/live-triggered surface like the LT slots are)
- An "Add new" row/button, opening a small inline form (name, info) — not a modal, consistent with the rest of this app's dockable-panel style

### 2b. Per-LT slot picker (replaces free-text name/info entry)

Each LT keeps its existing 10-slot row (same visual slot-number/filled/selected language you already have), but:
- **Assigning a slot** = open a small dropdown/searchable-select of library entries (or entry-pairs for two-person: two side-by-side selects, left/right) and pick one — no typing.
- **Loading a slot** = same gesture as today (click/mousedown-mouseup) — this doesn't change, since it's independent from the library rework.
- **Quick-add/quick-edit button**: a small "+" next to the slot picker's dropdown (add) and a "✎" shown once a slot has an entry assigned (edit). Both jump to the Library section, scrolled/focused to either a blank add-form or the assigned entry's edit-form. This is a navigation shortcut into the *same* library UI from 2a — not a second editing surface, so there's exactly one place that mutates library data.

### 2c. Two-person specifics

Two-person's slot picker needs two selects (left entry / right entry) instead of one. The existing right-side fields (`alt-2-right-name`, `alt-2-right-info`) become read-only displays of the right-selected entry, mirroring the left side. Picking the same entry for both sides is allowed and unrestricted.

---

## 3. Sync: control panel → browser source

No new transport needed — this reuses the existing BroadcastChannel (`obs-lower-thirds-modular`) + localStorage-relay pattern already in place for `slot/update`, and the same `storage`-event + poll-fallback pattern just added for custom fonts:
- The **library entries** need to reach the browser source too, because rendering needs the resolved name/info — but the browser source should resolve `entryId → {name, info}` itself (mirrors how it already resolves `styleId → style plugin`), not have the control panel resolve it and send flat text. This keeps the "browser source is the renderer, control panel is the editor" boundary clean, and means a library edit propagates to an already-visible LT without needing a slot/update event at all — the browser source just re-reads the library on `storage`/poll and re-renders.
- Concretely: `bootstrap-browser.js` gains a `syncLibrary()` alongside the existing `syncCustomFonts()`, called on load + on `storage` events for `globals.library.entries` + poll fallback. The render path resolves the LT's active `entryId`(s) against the synced library at render time, not at slot-update time.
- Logo is unaffected by this — it stays part of the existing per-slot settings flow (`styleSettings`/`settings.logoImage` etc.), untouched by the library sync.

---

## 4. Component contract changes

This does touch the plugin contract, since "what a slot stores" changes shape per component:
- `component/render.global.js`'s `mount`/`update` currently take `settings` with raw `name`/`info` (and `rightName`/`rightInfo` for two-person). Going forward they'd take the **resolved** entry data (still just `name`/`info` — the component doesn't need to know about `entryId` at all; resolution happens before mount/update is called). So actually **no component contract break** — the resolution step sits between "read slot's entryId(s)" and "call component.mount/update," which is `bootstrap-browser.js`'s job, not the component's. This means adding a 3rd component later only needs to define its own slot-reference shape (1 entry? 2? something else?) and nothing else changes.
- **Empty/no-selection render rule:** if a slot's `entryId` doesn't resolve (nothing assigned, or the entry was deleted), the component receives empty `name`/`info` — which, per the existing `shouldShow` logic in `handleSlotUpdate` (`hasLeft = name.length > 0 && info.length > 0`), already means the LT just doesn't show. No new "placeholder" state needed; this falls out of behavior that already exists.
- Control-panel side: `panel.global.js` HTML templates for the memory-slot row and the name/info fields need reworking (dropdown instead of text input), and each component's slot-picker logic (`checkSlotsLocal`/`bindMemorySlotsLocal`, currently living directly in `panel.global.js`) needs to resolve/write `entryId` instead of raw text.

---

## 5. Phased build order

Doing this as one big change is risky to verify. I'd split it:

1. ✅ **Library data + CRUD UI only** (no LT integration yet). Shipped: `#library-panel` (standalone collapsible, above the LT panels), `core/js/control-panel-library.global.js` (add/edit/hold-to-delete, persisted to `globals.library.entries`), `common/css/content-library.css`. Covered by `tests/17-content-library.spec.js` (7 tests). No existing behavior touched — full suite (121/121) green.
2. ✅ **Browser source resolution.** Shipped: `bootstrap-browser.js` gains `syncLibrary()` (same storage-event + poll pattern as custom fonts) and exposes `window.modularLowerThird.library.{getEntries, resolveEntry}`. Not called from the render path yet — no LT slot references a library entry until phase 3/4 — so tested directly against the exposed API. Verified live: fresh-load resolution, live edit propagation, deletion → `null`, unknown/empty id → `null`. Covered by `tests/18-library-sync.spec.js` (4 tests). Full suite (125/125) green.
3. ✅ **Single-person slot picker rework.** Shipped: `#alt-1-entry-picker` (a `<select class="storable">`, persisted value is a library entryId) replaces free-typed name/info; `#alt-1-name`/`#alt-1-info` are now disabled, derived display fields; a "— Select —" blank option plus a separate `#alt-1-entry-clear` button both clear the selection (both requested explicitly); the 10 memory slots each store one entryId reference (`.stored-entry-id`) — saving captures the picker's current selection, loading re-selects it (loads immediately, no separate apply step), hold-deleting the *currently active* slot also clears the LT itself, not just the shortcut. `jumpNextSlotLocal`/`loadMemorySlotFromElement` (the autoload-advance path) converted to the same entryId model. Verified live end-to-end: control panel picker → browser source render, plus live library edit/delete propagating into the picker and its option labels in real time. Required updating 8 existing test files to the new interaction model (`tests/03/05/06/07/08/10/11`) plus a new `tests/19-single-person-entry-picker.spec.js` for the library-integration-specific rules. Full suite (131/131) green.
4. ✅ **Two-person slot picker rework.** Shipped: independent `#alt-2-entry-picker` (left) and `#alt-2-right-entry-picker` (right), each with its own clear button and disabled display fields; memory slots store one entryId per side (`.stored-left-entry-id` / `.stored-right-entry-id`); a slot is "active" only when *both* sides match; the edit-in-place binding from phase 3 extends naturally — editing either side edits that side of the bound slot, and the slot only fully unbinds once *both* sides are empty (clearing one side alone keeps it bound via the other). Picking the same entry for both sides works with no restriction, as decided. Verified live end-to-end (both pickers → both sides rendering on the browser source, plus the full edit/clear/rebind matrix). Updated 3 existing test files (`tests/04/05/07`) plus a new `tests/20-two-person-entry-pickers.spec.js` for the paired-specific rules.
5. ✅ **Quick-add/quick-edit shortcut.** Shipped, per the user's own proposed UX rather than the original "jump to library for edit too" idea:
   - **Add ("+")**: always available next to every picker; opens/expands the Library section and focuses its blank add form (`window.ControlPanelLibrary.focusAddForm()`), resetting any in-progress library edit back to blank first so a new entry never lands on top of one being edited.
   - **Edit (pencil, shown only once an entry is selected)**: inline editing — enables that side's name/info display fields in place, focuses the name field, and swaps itself into a "Save" look; the clear button doubles as "Cancel" while editing. Saving calls `window.ControlPanelLibrary.updateEntry(id, fields)` — writing to the *library entry itself*, so it updates every LT/slot/side referencing it live, not just the one being edited from.
   - Two-person tracks edit state independently per side (`editingBySide`), so editing left doesn't disable or affect right.
   - `applyEntryToDisplay()` no-ops while a side is mid-edit, so an unrelated library change elsewhere can't clobber in-progress typing.
   Verified live (both single- and two-person): add opens/focuses correctly and resets an in-progress edit; inline edit enables/disables the right fields, saves to the shared entry (confirmed visible in the Library list and on a *different* LT referencing the same entry), and cancel correctly reverts without persisting. Covered by `tests/21-quick-add-edit.spec.js` (7 tests).
6. ✅ **Removed dead code left over from before the single/two-person split and the entryId rework:**
   - Single-person's panel HTML carried a copy-pasted, permanently-hidden `#alt-1-right-person` block (`.storable` right-name/right-info inputs, a right logo preview) — single-person never toggles `.two-person-only.is-hidden` visible, so these inputs silently persisted/read localStorage for fields the operator could never see or use. Removed entirely.
   - Each of single-person's 10 memory-slot `<li>` elements also carried leftover `.stored-right-name`/`.stored-right-info` divs from the same copy-paste — always-empty, written on every slot save, read by nothing (only `.stored-entry-id` matters now). Removed.
   - `core/js/control-panel-utils.js`'s `getMemorySlotState`/`memorySlotMatches`/`findNextMemorySlotNumber` — the old free-text-name/info "find next slot" implementation, fully superseded by each component's own local entryId-based `jumpNextSlotLocal` (phase 3/4). Confirmed no callers anywhere (repo-wide grep, no test references) and removed along with their exports.
   - Verified two-person's own `#alt-2-right-person` block is legitimately live (toggled visible via `rightPersonGroup.classList.remove("is-hidden")`) — left untouched.
   - Confirmed (again) no per-slot custom-logo remnants anywhere.
   Full suite green (155/155) after removal.
7. ✅ **Test restructure for memory slots.** `tests/05-memory-slots.spec.js` used to carry two near-identical describe blocks (LT1 vs. LT2) asserting the same save/load/delete/active-slot/stored-class behavior with different selectors — exactly the "generic per-component contract" this phase was meant to fix, written before final behavior settled. Replaced with a single parametrized contract: a small per-component config (picker/field selectors, slot-id builder, entry-reference locators, a `setEntry` closure that knows single- vs. paired-entry shape) drives one shared set of 9 tests, run once per component. Genuinely non-generic behavior (single vs. paired entry references, "edit in place" binding, cross-side independence) already lived in `tests/19`/`tests/20` and was left untouched there — this pass only removed the *duplicated* generic coverage. The one LT1-specific cross-page browser-sync assertion stayed as its own small describe block (it exercises the BroadcastChannel/localStorage sync path via a slot load, not slot mechanics, so it doesn't fit the generic contract or `tests/12`). Full suite green (156/156, 1 pre-existing unrelated flake).

Each phase should land as its own commit with the full suite green, same discipline as the last few fixes.

---

## Resolved (no longer open)

- ~~Library tab location~~ → standalone collapsible section, above the LTs.
- ~~Entry logo~~ → stays LT-level; no logo field on library entries.
- ~~Empty/no-selection state~~ → falls out of the existing `shouldShow` logic; no new placeholder needed.
