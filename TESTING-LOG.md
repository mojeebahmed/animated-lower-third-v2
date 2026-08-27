# Manual Testing Log

A running log of issues found while manually testing the modular v2
system (UI walkthrough, building a new animation style, building a new
LT component), plus notes on how visual behavior gets verified. Kept
separate from `CHANGELOG.md` — this is a working list, not a release
history; entries move to `CHANGELOG.md` once fixed and verified, and get
removed from here.

Status legend: 🔴 open · 🟡 investigating · ✅ fixed & verified

---

## Round 1 — UI walkthrough

### 1. ✅ `clean-slide` (4th style) not selectable in the style spinner
Four styles exist in `plugins/styles/lower-thirds/` and all four are
listed in `plugins.manifest.js`, but the style control is a number
spinner capped at `max="3"`, and `styleIdFromStyle()` never mapped `"4"`
to `clean-slide` — so it was unreachable from the UI no matter how it
was clicked.
**Fix:** raised both LTs' spinner `max` to `4` and added the `"4" →
"clean-slide"` mapping. Regression: `tests/22-...spec.js` test 1.

### 2. ✅ Content Library "+" button pushed the logo out of the person row
The `.library-action-bar` row had been nested inside `.textfields-container`,
a flex sibling of `.logo-container` within `.person-edit-group`. Adding
height there pushed only the picker/fields down while the logo (same
row, fixed size) stayed put, visually detaching it.
**Fix:** moved the action-bar to be a sibling *before* `.person-edit-group`
(above the whole person block: logo + picker), in both LT1 and LT2's
left/first person. Regression: test 2.

### 3 & 4. ✅ LT2 rendered both people on the same side; alignment setting was meaningless
Root cause: `render.global.js`'s `update()` always applied a
`left`/`center`/`right` class to the root (defaulting to `"left"`,
copied from single-person's pattern), which overrides `.tp-stage`'s
default `justify-content: space-between` with `flex-start` — packing
both people together on one side instead of spreading them across the
LT. The alignment radio control itself was also already effectively
dead (silently `disabled` in JS), just never removed from the panel.
**Fix:** removed the alignment concept from two-person entirely — no
control in the panel, no class applied in render, dead CSS removed —
since with two people always shown, per-LT alignment has no meaningful
effect; the layout is always left person on the left, right person on
the right. Regression: test 3+4 (also updated `tests/04-two-person-slot.spec.js`'s
old alignment test, which asserted the buggy behavior).

### 5. ✅ LT2's logo-visibility toggle only controlled person 1's preview in the control panel
The sync code did `container.querySelector(".logo-container")` —
`querySelector` returns only the *first* match, so only the left side's
preview ever toggled, even though the single checkbox correctly hid
both logos in the render.
**Fix:** switched to `querySelectorAll` + `forEach` so both sides toggle
together. Regression: test 5.

### 6. ✅ Border visibility toggle didn't work (both LTs)
Two checkboxes (`-border-thickness`, `-border-color`) act as one
"border enabled" toggle shown as two icons, kept in sync by OR-ing their
checked states together on every change. That OR made the pair
permanently "sticky on": once either was checked, unchecking one alone
was immediately forced back on by the other still being checked, so the
border could never actually be turned off again.
**Fix:** `syncBorderControls` now takes the checkbox that actually
triggered the change and mirrors both to *that one's* new state, rather
than OR-ing current states together. Regression: test 6.

### 7. ✅ Logo setting didn't re-enable after leaving `original-style-2` without a reload
Two compounding bugs:
- The style spinner's up/down buttons only dispatch a synthetic
  `"input"` event (native `stepUp()`/`stepDown()` fire no event at all),
  but the function that re-applies style-based restrictions (enabling/
  disabling the logo setting, etc.) was bound only to `"change"` — so it
  never re-ran when the style was changed via the buttons, only reading
  its true state again on a full page reload.
- Even when it did run, restoring the logo checkbox from storage only
  applied if a value had ever been explicitly persisted; if not (never
  interacted with logo before hitting style-2), leaving style-2 left it
  stuck at the `false` that style-2 had forced, instead of falling back
  to its true default (checked).
**Fix:** bound the restriction function to both `"change"` and
`"input"`; changed the restore branch to default to `checked` when
nothing is stored, instead of leaving the in-memory value from the
style-2 branch. Also factored the logo-container hide/show sync into
one shared function called from every path that changes the checkbox's
state (the change handler, mount, and the restriction function itself),
so they can't drift out of sync again. Regression: test 7.

---

## Round 2 — Main Settings

### 1. ✅ "Show More" was permanently visible, independent of the main "+/-" accordion
An earlier fix (see `tests/13-show-more-real-click.spec.js`'s history
comment) de-nested `#global-more-toggle`/`#global-more-settings` out of
`#global-configuration` to fix a real click-interception bug (a stray
missing closing tag had made `#global-configuration` swallow everything
after it). That fix worked, but as a side effect made "Show More"
permanently reachable regardless of the main accordion's state — unlike
legacy, where it's a genuine two-level disclosure (Show More only
reachable once Main Settings is expanded; collapsing Main Settings
collapses Show More with it).

This same de-nesting also **orphaned a batch of CSS**: `#global-configuration
#theme-options`, `.logos-options`, `.default-options`, `.bottom-options`
(layout rules for the theme dropdown, default-logo bank, appearance
checkboxes, and backup buttons) were all scoped as descendants of
`#global-configuration`, but the elements they targeted had moved
outside it — so none of those selectors matched anything any more. This
was the actual cause of "the theme dropdown is too short" and "the
appearance tab layout is misaligned."

**Fix:** re-nested `#global-more-toggle`/`#global-more-settings` back
inside `#global-configuration` (this time with the closing tag in the
right place), restoring the intended two-level disclosure and — as a
side effect of the DOM being correct again — restoring every orphaned
CSS selector's scoping without touching the CSS itself. Regression:
updated `tests/13-show-more-real-click.spec.js` (now covers both "not
reachable until expanded" and "collapsing the parent collapses this
too") and `tests/15-custom-fonts.spec.js` (needed the extra
open-the-main-accordion step before its real clicks on
`#global-more-toggle`).

### 2. ✅ Main Settings never got the blue "active" highlight border
The CSS rule (`#alt-main-config-content.active`) already existed and
matched every LT panel's own active-highlight pattern — nothing ever
added the `active` class based on the master switch. Fixed in
`core/js/control-panel-global-ui.global.js`. Regression:
`tests/23-main-settings-fixes.spec.js` test 1.

### 3. ✅ Global timing settings audit
See the new "Timing" section in `README.md` for the full model. One real
bug found and fixed: the per-LT "in-out" (animation-time) field never
consulted the global in-out value when empty — it silently fell back to
a hardcoded `"4"` instead, unlike active/inactive time, which both
correctly fell back to their global counterparts. Fixed in both
components' `panel.global.js`. One inconsistency investigated and kept
as documented, intentional behavior rather than "fixed": one-shot has no
global fallback (checking global one-shot does not force it on for
every LT) — this is now explicitly called out in the README rather than
silently differing from the time-fields' fallback pattern. Also removed
4 fields (`global_animation_time`/`global_active_time`/
`global_inactive_time`/`global_oneshot`) that were written into every
`slot/update` payload but never read anywhere — dead since each caller
already resolves against the global inputs itself before this point.
Regression: `tests/23-main-settings-fixes.spec.js` test 6.

### 4. ✅ 3 of the 4 Appearance-tab checkboxes did nothing
`set-slot-numbers`, `set-switch-position`, and `set-tooltips` had markup
and `.checkbox-storable` persistence, but zero wiring anywhere in v2 —
confirmed via a full-repo grep before implementing. Ported from the
legacy control panel's equivalent handlers, adapted where legacy read
raw stored text and v2 needed to resolve a Content Library entryId
instead:
- `set-slot-numbers` — toggles `.hide` on every `.slot-number`.
- `set-switch-position` — toggles `.switch-left` on `.switch`,
  `.drag-handle`, and `.main-title`.
- `set-tooltips` — shows a hover tooltip on stored memory slots with the
  resolved library entry's name/info (single-person: one entry;
  two-person: left + right). Watches for slot/library changes via a
  `MutationObserver` on the memory-slot lists rather than threading a
  callback through every save/load/delete code path — **caught and fixed
  a real infinite-loop bug during verification**: the observer's own
  callback inserts/rewrites the tooltip nodes it's watching for, which
  queued a fresh mutation and re-triggered itself forever, freezing the
  page. Fixed by disconnecting the observer for the duration of its own
  DOM writes.
`set-preview` already worked (existing implementation, unaffected).
Regression: `tests/23-main-settings-fixes.spec.js` tests 2–4.

### 5. ✅ Default Logos: reduced from 4 slots to 2, and reset no longer breaks them
Audited: only slots 1 and 2 (`#alt-1-logo-default`, `#alt-2-logo-default`)
were ever actually read — each is the literal fallback `<img>` element
each LT's own logo picker falls back to when no per-LT logo is set (not
a separate lookup table, the *same* DOM node). Slots 3 and 4 were pure
dead weight, left over from the legacy 4-LT layout with no v3/v4 LT
component to ever reference them. Also found a real regression versus
legacy: neither default image had a baked-in `src`, so a Reset (or any
localStorage clear) left them as broken images until manually
re-uploaded — legacy avoided this by re-seeding a hardcoded path in its
reset handler, a fix v2 never got. Fixed by removing slots 3–4 and
baking a real `src` (`../logos/logo_1.png` / `logo_2.png`) directly into
the HTML — more robust than legacy's approach, since it survives *any*
localStorage wipe, not only ones that go through the Reset button
specifically. Regression: `tests/23-main-settings-fixes.spec.js` test 5.

### 6. ✅ System tab (import / export / reset): confirmed working correctly
Audited end to end: export dumps the entirety of `localStorage`
(settings, Content Library, memory slots — nothing special-cased or
missed) into a JSON blob; import parses and replays it back
key-for-key; reset clears everything and reloads. All equivalent to
legacy's approach, and correctly include the Content Library and memory
slots that didn't exist in legacy — no action needed here beyond the
Default Logos / reset-regression fix in item 5 above.

### 7. Noted, not fixed this round (flagged for future triage)
- **Drag-to-reorder LT panels**: `jquery-ui.js` is loaded and every panel
  still has a `.drag-handle`, but nothing calls `.sortable()` on
  `#sortable` — the handles are visible but inert. Present in legacy,
  missing in v2; looks like an oversight from the modular rewrite rather
  than an intentional removal.
- **Hotkeys**: legacy's `hotkeys.js` and its extensive per-slot keyboard
  shortcuts have no v2 equivalent at all — already known/discussed as an
  intentionally deferred feature (see `CHANGELOG.md`), not a new finding.

---

## How visual behavior gets verified

No dedicated "visual regression" tooling (no pixel-diffing library) —
verification for this round leaned on three complementary techniques,
all via Playwright driving real Chromium (not a headless-DOM-only
assertion library), matching the same approach used for every fix this
project has gone through:

1. **Structural/computed-style assertions.** For most bugs the fastest,
   most reliable check isn't a screenshot at all — it's asking the real
   browser for the computed value that actually drives the visual
   result: `getComputedStyle(el).getPropertyValue('--slot-border_thickness_amount')`,
   `el.boundingClientRect()`/`boundingBox()` for position/spacing,
   `classList.contains(...)`, etc. This is what caught and confirmed the
   border toggle, logo-container sync, and LT2 layout fixes — actual
   numbers (a real gap in pixels between the left/right person boxes),
   not a guess from eyeballing a picture.
2. **Full end-to-end wiring**, not just the control panel in isolation:
   a real second page for `browser-source-modular.html`, sharing
   localStorage with the control panel page (same browser context), so
   a control panel change is verified all the way through the actual
   BroadcastChannel/localStorage-relay sync path to what the render
   produces — the same two-page pattern the Playwright test suite uses.
3. **Screenshots, when the question is genuinely "does this look
   right"** rather than "is this the right value" — e.g. confirming the
   library "+" button no longer visually clashed with the accordion
   icon, or confirming LT2's two people actually appear spread across
   the frame rather than just trusting the bounding-box numbers. Taken
   at whatever size matches what's being checked: a "stream output"-ish
   1280×720 for render/browser-source screenshots (OBS's typical
   canvas), and a taller narrow viewport for control-panel screenshots
   since the panel is a scrolling sidebar, not a full-width page. Since
   the browser source's default background is transparent, a screenshot
   of it alone is often blank white — verification code injects a
   temporary dark background style just for the screenshot when a human
   needs to actually see it (this doesn't affect the render pipeline
   being tested, only the debug capture).

None of this is committed as permanent test infrastructure by itself —
probes are throwaway scripts run against a local static server during
the fix; the *lasting* artifact is the regression test added to
`tests/` afterward (see `tests/22-manual-testing-round1-fixes.spec.js`
for this round), using the same assertion styles (computed CSS vars,
bounding boxes, cross-page polling) as the ad-hoc probes that found the
bug in the first place.
