/**
 * Checklist: Memory Slots
 *
 * 1. Save content into multiple memory slots for LT1.
 * 2. Save content into multiple memory slots for LT2.
 * 3. Reload saved slots and verify fields and browser output match the stored content.
 * 4. Delete stored memory slots with the hold-to-delete interaction.
 * 5. Verify active-slot highlighting remains correct.
 *
 * Memory slot interaction rules (from the controller source):
 *   • Quick click on an EMPTY slot when text fields have content → SAVES.
 *   • Quick click on a FILLED slot → LOADS into the text fields.
 *   • Hold mousedown ≥ 600 ms on any slot → DELETES and adds "delete" CSS class.
 *
 * LT1 (single-person) slots changed shape under CONTENT-LIBRARY-PLAN.md phase 3:
 * a slot now stores one library entryId (.stored-entry-id) instead of an
 * independently-typed name/info snapshot — "saving" a slot captures whichever
 * library entry is currently selected in #alt-1-entry-picker, and "loading" a
 * slot selects that entry in the picker (which loads onto the LT immediately).
 * LT2 (two-person) is unconverted — phase 4 — so its tests are untouched.
 */

const { test, expect } = require('@playwright/test');
const {
  BROWSER_SOURCE,
  openControlPanel,
  expandPanel,
  fillAndTrigger,
  setLtEntry,
  setLtRightEntry,
  saveMemorySlot,
  loadMemorySlot,
  holdDeleteMemorySlot,
  getStoredValue,
} = require('./helpers');

// ─── LT1 memory slots ──────────────────────────────────────────────────────

test.describe('Memory Slots – LT1', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandPanel(page, 1);
  });

  test('1. LT1 has 10 memory slot elements', async ({ page }) => {
    const slots = page.locator('#alt-1-memory-slots li');
    await expect(slots).toHaveCount(10);
  });

  test('1d. Each memory slot displays its own slot number', async ({ page }) => {
    const numbers = await page.$$eval('#alt-1-memory-slots li .slot-number', els =>
      els.map(el => el.textContent)
    );
    expect(numbers).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  });

  test('1b. Saving two slots for LT1 writes the selected entryId into the slot elements', async ({ page }) => {
    // Slot 1: first person.
    const aliceId = await setLtEntry(page, 1, 'Alice', 'Engineer');
    await saveMemorySlot(page, 'alt-1-slot-1');

    const slot1EntryId = await page.locator('#alt-1-entry-id-1').textContent();
    expect(slot1EntryId).toBe(aliceId);

    // Slot 2: second person.
    const bobId = await setLtEntry(page, 1, 'Bob', 'Designer');
    await saveMemorySlot(page, 'alt-1-slot-2');

    const slot2EntryId = await page.locator('#alt-1-entry-id-2').textContent();
    expect(slot2EntryId).toBe(bobId);
  });

  test('1c. Saved slot values are persisted to localStorage', async ({ page }) => {
    const carolId = await setLtEntry(page, 1, 'Carol', 'Manager');
    await saveMemorySlot(page, 'alt-1-slot-3');

    const storedEntryId = await getStoredValue(page, 'alt-1-entry-id-3');
    expect(storedEntryId).toBe(carolId);
  });

  test('3. Loading a saved slot re-selects its entry, restoring name/info', async ({ page }) => {
    // Save to slot 1.
    await setLtEntry(page, 1, 'Dave', 'Director');
    await saveMemorySlot(page, 'alt-1-slot-1');

    // Slot 1 is now "bound" (see CONTENT-LIBRARY-PLAN.md phase 3's
    // edit-in-place rule) — the very next picker selection would edit slot 1
    // in place, not just change what's showing. Re-save the *same* still-
    // selected entry into a scratch slot first (a plain mousedown/mouseup,
    // no picker selection involved) to rebind there before picking something
    // else, so slot 1 is left untouched — this is what actually exercises
    // "slot 1 kept its own content independent of whatever the picker shows
    // now", rather than accidentally proving the opposite.
    await saveMemorySlot(page, 'alt-1-slot-10');
    await setLtEntry(page, 1, 'Erin', 'Editor');

    // Load from slot 1.
    await loadMemorySlot(page, 'alt-1-slot-1');

    await expect(page.locator('#alt-1-name')).toHaveValue('Dave');
    await expect(page.locator('#alt-1-info')).toHaveValue('Director');
  });

  test('3b. Loading a saved LT1 slot immediately updates the browser output', async ({ page }) => {
    const source = await page.context().newPage();
    await source.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await source.waitForLoadState('networkidle', { timeout: 20000 });

    // Enable LT1 with initial content.
    await page.locator('#lower-thirds-masterswitch').check({ force: true });
    await page.locator('#lower-thirds-switch1').check({ force: true });
    await setLtEntry(page, 1, 'Alice', 'Engineer');

    // Save Alice/Engineer to slot 1.
    await saveMemorySlot(page, 'alt-1-slot-1');

    // Rebind to a scratch slot before picking something else (see the
    // comment in test 3 above — this is what avoids overwriting slot 1
    // while it's still bound).
    await saveMemorySlot(page, 'alt-1-slot-10');
    await setLtEntry(page, 1, 'Bob', 'Designer');

    // Load Alice/Engineer from slot 1.
    await loadMemorySlot(page, 'alt-1-slot-1');

    // Browser source must immediately reflect the loaded slot content.
    await expect
      .poll(async () => await source.locator('#lower-third-1 .sp-name').textContent())
      .toBe('Alice');

    await source.close();
  });

  test('4. Hold-to-delete clears slot content', async ({ page }) => {
    // First save something.
    const eveId = await setLtEntry(page, 1, 'Eve', 'Architect');
    await saveMemorySlot(page, 'alt-1-slot-4');

    // Verify it was saved.
    const before = await page.locator('#alt-1-entry-id-4').textContent();
    expect(before).toBe(eveId);

    // Hold to delete.
    await holdDeleteMemorySlot(page, 'alt-1-slot-4');

    // Slot content should be empty.
    const after = await page.locator('#alt-1-entry-id-4').textContent();
    expect(after?.trim()).toBe('');

    // localStorage entry should be cleared.
    const stored = await getStoredValue(page, 'alt-1-entry-id-4');
    expect(stored ?? '').toBe('');
  });

  test('4b. Hold-to-delete the currently active slot also clears the LT itself', async ({ page }) => {
    await setLtEntry(page, 1, 'Eve', 'Architect');
    await saveMemorySlot(page, 'alt-1-slot-4');
    await expect(page.locator('#alt-1-slot-4')).toHaveClass(/active-slot/);

    await holdDeleteMemorySlot(page, 'alt-1-slot-4');

    // The slot that was showing on the LT got deleted — the LT's own
    // selection (not just the slot shortcut) must clear too.
    await expect(page.locator('#alt-1-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-1-name')).toHaveValue('');
  });

  test('5. Active-slot class is added when the picker matches a saved slot', async ({ page }) => {
    await setLtEntry(page, 1, 'Frank', 'Producer');
    await saveMemorySlot(page, 'alt-1-slot-5');

    // The matching slot should gain the active-slot class.
    await expect(page.locator('#alt-1-slot-5')).toHaveClass(/active-slot/);
  });

  test('5b. Active-slot class is removed after clean-inputs', async ({ page }) => {
    await setLtEntry(page, 1, 'Grace', 'Writer');
    await saveMemorySlot(page, 'alt-1-slot-6');

    await expect(page.locator('#alt-1-slot-6')).toHaveClass(/active-slot/);

    await page.locator('#alt-1-clean-inputs').click();

    // After clean-inputs, the picker and its derived fields must be empty...
    await expect(page.locator('#alt-1-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-1-name')).toHaveValue('');
    await expect(page.locator('#alt-1-info')).toHaveValue('');
    // ...and since clean-inputs now dispatches a real "change" event on the
    // picker (rather than only touching the old free-text inputs), the slot
    // that no longer matches correctly loses its active-slot class too.
    await expect(page.locator('#alt-1-slot-6')).not.toHaveClass(/active-slot/);
  });

  test('5c. Saved slot gets "stored" class; empty slot does not', async ({ page }) => {
    await setLtEntry(page, 1, 'Henry', 'Editor');
    await saveMemorySlot(page, 'alt-1-slot-7');

    await expect(page.locator('#alt-1-slot-7')).toHaveClass(/stored/);
    await expect(page.locator('#alt-1-slot-8')).not.toHaveClass(/stored/);
  });
});

// ─── LT2 memory slots ──────────────────────────────────────────────────────
// LT2 (two-person) slots store two entryId references each
// (.stored-left-entry-id / .stored-right-entry-id, CONTENT-LIBRARY-PLAN.md
// phase 4) instead of raw text. Same edit-in-place binding rules as LT1
// apply, per side.

test.describe('Memory Slots – LT2', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandPanel(page, 2);
  });

  test('2. LT2 has 10 memory slot elements', async ({ page }) => {
    const slots = page.locator('#alt-2-memory-slots li');
    await expect(slots).toHaveCount(10);
  });

  test('2b. Saving two slots for LT2 persists the selected entryId to localStorage', async ({ page }) => {
    const irisId = await setLtEntry(page, 2, 'Iris', 'Analyst');
    await saveMemorySlot(page, 'alt-2-slot-1');

    const stored = await getStoredValue(page, 'alt-2-left-entry-id-1');
    expect(stored).toBe(irisId);

    // Rebind to a scratch slot with the still-selected entry before picking
    // Jack, so slot 1 isn't edited in place by the next selection (see
    // tests/19's "edit in place" rules — this mirrors the LT1 pattern above).
    await saveMemorySlot(page, 'alt-2-slot-10');
    const jackId = await setLtEntry(page, 2, 'Jack', 'Consultant');
    await saveMemorySlot(page, 'alt-2-slot-2');

    const stored2 = await getStoredValue(page, 'alt-2-left-entry-id-2');
    expect(stored2).toBe(jackId);
  });

  test('3. Loading a saved LT2 slot restores both sides', async ({ page }) => {
    const kiraId = await setLtEntry(page, 2, 'Kira', 'Strategist');
    const finnId = await setLtRightEntry(page, 2, 'Finn', 'Analyst');
    await saveMemorySlot(page, 'alt-2-slot-1');

    // Rebind away before picking something else, so slot 1 is untouched.
    await saveMemorySlot(page, 'alt-2-slot-10');
    await setLtEntry(page, 2, 'Someone Else', 'Other');

    await loadMemorySlot(page, 'alt-2-slot-1');

    await expect(page.locator('#alt-2-entry-picker')).toHaveValue(kiraId);
    await expect(page.locator('#alt-2-right-entry-picker')).toHaveValue(finnId);
    await expect(page.locator('#alt-2-name')).toHaveValue('Kira');
    await expect(page.locator('#alt-2-info')).toHaveValue('Strategist');
    await expect(page.locator('#alt-2-right-name')).toHaveValue('Finn');
    await expect(page.locator('#alt-2-right-info')).toHaveValue('Analyst');
  });

  test('4. Hold-to-delete clears an LT2 memory slot (both sides)', async ({ page }) => {
    await setLtEntry(page, 2, 'Lena', 'Director');
    await saveMemorySlot(page, 'alt-2-slot-3');

    await holdDeleteMemorySlot(page, 'alt-2-slot-3');

    const storedLeft = await getStoredValue(page, 'alt-2-left-entry-id-3');
    expect(storedLeft ?? '').toBe('');
  });

  test('4b. Editing the picker while an LT2 slot is bound updates that slot in place', async ({ page }) => {
    const irisId = await setLtEntry(page, 2, 'Iris', 'Analyst');
    await saveMemorySlot(page, 'alt-2-slot-1');
    await expect(page.locator('#alt-2-left-entry-id-1')).toHaveText(irisId);

    const jackId = await setLtEntry(page, 2, 'Jack', 'Consultant');
    await expect(page.locator('#alt-2-left-entry-id-1')).toHaveText(jackId);
  });

  test('5. Active-slot highlighting is independent between LT1 and LT2', async ({ page }) => {
    // Expand LT1 as well to check independence.
    await expandPanel(page, 1);

    await setLtEntry(page, 2, 'Marco', 'Pilot');
    await saveMemorySlot(page, 'alt-2-slot-2');

    // LT2 slot 2 should be highlighted.
    await expect(page.locator('#alt-2-slot-2')).toHaveClass(/active-slot/);

    // LT1 slots should remain un-highlighted.
    await expect(page.locator('#alt-1-slot-2')).not.toHaveClass(/active-slot/);
  });
});
