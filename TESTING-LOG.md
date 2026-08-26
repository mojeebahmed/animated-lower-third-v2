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
