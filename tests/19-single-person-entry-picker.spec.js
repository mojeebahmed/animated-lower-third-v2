/**
 * Content Library — Phase 3 (CONTENT-LIBRARY-PLAN.md)
 *
 * Single-person (LT1) slot picker rework: name/info are no longer free-typed
 * — #alt-1-entry-picker is a <select class="storable"> whose value is a
 * library entryId; #alt-1-name/#alt-1-info are derived, disabled display
 * fields. Memory slots now store one entryId reference each
 * (.stored-entry-id) instead of an independently-typed snapshot.
 *
 * tests/03/05/06/07/08/10/11 already cover the individual behaviors this
 * touches (updated in place for the new model); this file covers the
 * cross-cutting rules specific to the library integration itself.
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel, expandPanel, setLtEntry, saveMemorySlot, loadMemorySlot, holdDeleteMemorySlot } = require('./helpers');

test.describe('Single-person entry picker', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandPanel(page, 1);
  });

  test('1. The picker starts on the blank "— Select —" option', async ({ page }) => {
    await expect(page.locator('#alt-1-entry-picker')).toHaveValue('');
    const firstOptionText = await page.locator('#alt-1-entry-picker option').first().textContent();
    expect(firstOptionText).toContain('Select');
  });

  test('2. Selecting an entry loads it onto the LT immediately (no separate apply step)', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');

    // No further action taken — the display fields must already reflect it.
    await expect(page.locator('#alt-1-name')).toHaveValue('Jane Doe');
    await expect(page.locator('#alt-1-info')).toHaveValue('Creative Director');
  });

  test('3. The clear button empties the selection and the display fields', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');

    await page.click('#alt-1-entry-clear');

    await expect(page.locator('#alt-1-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-1-name')).toHaveValue('');
    await expect(page.locator('#alt-1-info')).toHaveValue('');
  });

  test('4. Editing the selected entry in the Library updates the display fields live', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');

    await page.click('#library-panel > .accordion');
    await page.click('.library-entry-edit');
    await page.fill('#library-info-input', 'Chief Creative Officer');
    await page.click('#library-save-btn');

    await expect(page.locator('#alt-1-info')).toHaveValue('Chief Creative Officer');
    // The picker's own option label should also reflect the edit.
    const selectedOptionText = await page.locator('#alt-1-entry-picker option:checked').textContent();
    expect(selectedOptionText).toContain('Chief Creative Officer');
  });

  test('5. Deleting the selected entry in the Library clears the LT', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');

    await page.click('#library-panel > .accordion');
    await page.evaluate(() => {
      document.querySelector('.library-entry-delete').dispatchEvent(new Event('mousedown', { bubbles: true }));
    });
    await page.waitForTimeout(700);
    await page.evaluate(() => {
      const btn = document.querySelector('.library-entry-delete');
      if (btn) btn.dispatchEvent(new Event('mouseup', { bubbles: true }));
    });

    // The stale entryId in the picker no longer matches any <option>, so the
    // select — and the derived display — fall back to empty.
    await expect(page.locator('#alt-1-entry-picker')).toHaveValue('');
  });

  // ── Memory slot "edit in place" (user-reported bug fix) ───────────────────
  // Loading (or saving into) a slot "binds" it: further picker changes edit
  // that same slot's stored reference instead of just changing what's
  // showing, until a different slot is loaded/saved into, or the selection
  // is cleared (which unbinds).

  test('6. Clearing the picker (via clear button) while a slot is bound also empties that slot', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await saveMemorySlot(page, 'alt-1-slot-1');
    await expect(page.locator('#alt-1-slot-1')).toHaveClass(/stored/);

    await page.click('#alt-1-entry-clear');

    await expect(page.locator('#alt-1-entry-id-1')).toHaveText('');
    await expect(page.locator('#alt-1-slot-1')).not.toHaveClass(/stored/);
  });

  test('7. Selecting "— Select —" while a slot is bound also empties that slot', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await saveMemorySlot(page, 'alt-1-slot-1');

    await page.selectOption('#alt-1-entry-picker', '');

    await expect(page.locator('#alt-1-entry-id-1')).toHaveText('');
  });

  test('8. Picking a different entry while a slot is bound updates (edits) that same slot', async ({ page }) => {
    const janeId = await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await saveMemorySlot(page, 'alt-1-slot-1');
    await expect(page.locator('#alt-1-entry-id-1')).toHaveText(janeId);

    const johnId = await setLtEntry(page, 1, 'John Smith', 'Lead Engineer');

    await expect(page.locator('#alt-1-entry-id-1')).toHaveText(johnId);
  });

  test('9. Loading a slot binds it: a later selection edits it, but an unrelated slot is unaffected', async ({ page }) => {
    const janeId = await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await saveMemorySlot(page, 'alt-1-slot-1');
    // Rebind away with the still-selected entry before saving slot 2, so
    // slot 1 isn't touched by picking John next.
    await saveMemorySlot(page, 'alt-1-slot-2');
    const johnId = await setLtEntry(page, 1, 'John Smith', 'Lead Engineer');
    await expect(page.locator('#alt-1-entry-id-2')).toHaveText(johnId);
    await expect(page.locator('#alt-1-entry-id-1')).toHaveText(janeId);

    // Now load slot 1 (rebinding to it) and edit it via the picker.
    await loadMemorySlot(page, 'alt-1-slot-1');
    const carolId = await setLtEntry(page, 1, 'Carol', 'Manager');

    await expect(page.locator('#alt-1-entry-id-1')).toHaveText(carolId);
    // Slot 2 must be unaffected by editing slot 1.
    await expect(page.locator('#alt-1-entry-id-2')).toHaveText(johnId);
  });

  test('10. Unbinding after a clear: picking something new afterward does not resurrect the cleared slot', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await saveMemorySlot(page, 'alt-1-slot-1');

    await page.click('#alt-1-entry-clear');
    await expect(page.locator('#alt-1-entry-id-1')).toHaveText('');

    // A later, unrelated selection must not silently repopulate slot 1.
    await setLtEntry(page, 1, 'John Smith', 'Lead Engineer');
    await expect(page.locator('#alt-1-entry-id-1')).toHaveText('');
  });

  test('11. Hold-deleting the currently bound slot unbinds it too', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await saveMemorySlot(page, 'alt-1-slot-1');

    await holdDeleteMemorySlot(page, 'alt-1-slot-1');
    await expect(page.locator('#alt-1-entry-picker')).toHaveValue('');

    // A later, unrelated selection must not silently repopulate slot 1.
    await setLtEntry(page, 1, 'John Smith', 'Lead Engineer');
    await expect(page.locator('#alt-1-entry-id-1')).toHaveText('');
  });
});
