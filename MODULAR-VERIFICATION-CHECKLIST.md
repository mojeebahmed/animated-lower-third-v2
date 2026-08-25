# Modular Verification Checklist

Manual verification checklist for the modular lower-thirds runtime.

## Setup

1. Open `lower thirds/control-panel-modular.html`.
2. Open `lower thirds/browser-source-modular.html` as the paired browser source.
3. Verify both pages load without console errors.
4. Verify default LT1 and LT2 panels appear in the control panel.

## Global Controls

1. Toggle the master switch on and off.
2. Verify both lower thirds respond correctly in the browser output.
3. Toggle preview visibility and verify preview UI behavior stays stable.
4. Change global animation, active, and inactive times.
5. Verify slot updates still render and time behavior follows the configured values.

## Single-Person Slot

1. Enter name and info in the single-person panel.
2. Toggle the slot switch on.
3. Verify the lower third appears in the browser output.
4. Change style, size, margins, font, colors, logo, borders, and shadows.
5. Verify each change updates the browser output correctly.
6. Use clean inputs and verify fields reset without breaking slot updates.

## Two-Person Slot

1. Enter left and right person data in the two-person panel.
2. Toggle the slot switch on.
3. Verify both sides render correctly in the browser output.
4. Change style, size, margins, font, colors, logo, borders, and shadows.
5. Verify each change updates the browser output correctly.
6. Use clean inputs and verify all fields reset correctly.

## Memory Slots

1. Save content into multiple memory slots for LT1.
2. Save content into multiple memory slots for LT2.
3. Reload saved slots and verify fields and browser output match the stored content.
4. Delete stored memory slots with the hold-to-delete interaction.
5. Verify active-slot highlighting remains correct.

## Timing And Status

1. Enable autoload and autotrigger for LT1.
2. Enable autoload and autotrigger for LT2.
3. Verify active/inactive monitor counters update during playback.
4. Verify active/inactive panel classes change correctly.
5. Verify autoload advances to the next memory slot when expected.
6. Verify oneshot and lock-active behave correctly.

## Persistence

1. Change representative settings in both slots.
2. Reload the control panel.
3. Verify stored values restore correctly.
4. Verify restored values still emit correct browser updates.

## Storage Migration

1. Run `window.ControlPanelModularUtils.getStorageMigrationReport()` in console.
2. (Backward-compatible alias) `window.ControlPanelModularUtils.getPhase5MigrationReport()` returns the same report.
3. Verify report includes both slot and global counters: `scannedLegacyKeys`, `migratedLegacyKeys`, `scannedLegacyGlobalKeys`, `migratedLegacyGlobalKeys`.
4. Confirm existing legacy data (for example `alt-1-name` and `theme`) still restores correctly after reload.
5. Change slot and global settings, reload, and verify values persist via scoped keys with no behavior regression.

## CSS Variable Routing

1. Open `browser-source-modular.html?demoSlots=3` (slot 3 uses `clean-slide` style).
2. Send style settings for slot 3 from the control panel and verify it renders correctly (font, colors, animation).
3. Verify slot 1 (or 2) also renders correctly with its own style settings after a page load — confirm each slot's`--slot-*` vars are independent.
4. In DevTools, inspect a `[data-slot-id]` element and confirm `--slot-*` CSS custom properties are present on it.
5. Confirm no `--alt-1-*` or `--alt-2-*` references remain in `clean-slide/style.css` or `two-person/render.css`.
6. Confirm the `.component-two-person.slot-2` CSS override block has been removed from `render.css`.

## Dynamic Slot Routing

1. Load the modular pages with `?demoSlots=3`.
2. Verify the control panel generates the extra slot container.
3. Verify the browser source renders the extra configured slot correctly.
4. Verify existing slots continue to work with the expanded configuration.

## Final Signoff

1. Confirm there are no duplicated updates or visual flicker when editing managed slots.
2. Confirm there are no console errors in either page during the checklist.
3. Confirm legacy fallback behavior still works for any unmanaged slot path if present.
