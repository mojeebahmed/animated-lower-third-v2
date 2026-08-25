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
const { openControlPanel, expandPanel, setLtEntry } = require('./helpers');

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
});
