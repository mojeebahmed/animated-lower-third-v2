/**
 * Content Library — Phase 5 (CONTENT-LIBRARY-PLAN.md)
 *
 * Quick-add / quick-edit shortcuts on each LT's entry picker:
 * - "+" opens the Library section (expanding it if collapsed) and focuses
 *   its blank add form — always available, no selection required.
 * - A pencil button (shown only once an entry is selected) enables that
 *   side's name/info display fields in place for inline editing, swapping
 *   itself into a "Save" look; the clear button doubles as "Cancel" while
 *   editing. Saving writes back to the library entry itself via
 *   window.ControlPanelLibrary.updateEntry(), so it updates everywhere the
 *   entry is used — not just this LT/side.
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel, expandPanel, setLtEntry, setLtRightEntry } = require('./helpers');

test.describe('Quick add / quick edit', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
  });

  test('1. The "+" button opens the Library section and focuses a blank add form', async ({ page }) => {
    await expandPanel(page, 1);

    // Library starts collapsed.
    await expect(page.locator('#library-content')).not.toHaveJSProperty('style.maxHeight', /.+/);

    await page.click('#alt-1-entry-add');
    await page.waitForTimeout(400);

    await expect(page.locator('#library-name-input')).toBeFocused();
    await expect(page.locator('#library-name-input')).toHaveValue('');
  });

  test("2. The \"+\" button resets an in-progress library edit back to a blank add form", async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await page.click('#library-panel > .accordion');
    await page.click('.library-entry-edit');
    await expect(page.locator('#library-name-input')).toHaveValue('Jane Doe');

    await page.click('#alt-1-entry-add');
    await page.waitForTimeout(200);

    await expect(page.locator('#library-name-input')).toHaveValue('');
    await expect(page.locator('#library-cancel-btn')).toBeHidden();
  });

  test('3. The edit (pencil) button is hidden until an entry is selected', async ({ page }) => {
    await expandPanel(page, 1);
    await expect(page.locator('#alt-1-entry-edit')).toBeHidden();

    await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await expect(page.locator('#alt-1-entry-edit')).toBeVisible();
  });

  test('4. Clicking edit enables the fields in place; saving updates the library entry everywhere', async ({ page }) => {
    await expandPanel(page, 1);
    const entryId = await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');

    await page.click('#alt-1-entry-edit');
    await expect(page.locator('#alt-1-name')).toBeEnabled();
    await expect(page.locator('#alt-1-entry-picker')).toBeDisabled();

    await page.fill('#alt-1-name', 'Jane Q. Doe');
    await page.fill('#alt-1-info', 'Chief Creative Officer');
    await page.click('#alt-1-entry-edit'); // now acts as Save

    await expect(page.locator('#alt-1-name')).toBeDisabled();
    await expect(page.locator('#alt-1-entry-picker')).toBeEnabled();

    const stored = await page.evaluate((id) => {
      const entries = JSON.parse(localStorage.getItem('globals.library.entries'));
      return entries.find((e) => e.id === id);
    }, entryId);
    expect(stored).toMatchObject({ name: 'Jane Q. Doe', info: 'Chief Creative Officer' });

    // The Library section's own list reflects it too.
    await page.click('#library-panel > .accordion');
    await expect(page.locator('.library-entry')).toContainText('Jane Q. Doe');
  });

  test('5. Canceling an inline edit (via the clear button) discards changes without clearing the selection', async ({ page }) => {
    await expandPanel(page, 1);
    const entryId = await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');

    await page.click('#alt-1-entry-edit');
    await page.fill('#alt-1-name', 'Unsaved Change');
    await page.click('#alt-1-entry-clear'); // cancel, not clear

    await expect(page.locator('#alt-1-entry-picker')).toHaveValue(entryId);
    await expect(page.locator('#alt-1-name')).toHaveValue('Jane Doe');
    await expect(page.locator('#alt-1-name')).toBeDisabled();

    const stored = await page.evaluate((id) => {
      const entries = JSON.parse(localStorage.getItem('globals.library.entries'));
      return entries.find((e) => e.id === id);
    }, entryId);
    expect(stored.name).toBe('Jane Doe');
  });

  test('6. Editing an entry shared across LT1 and LT2 updates both live', async ({ page }) => {
    await expandPanel(page, 1);
    await expandPanel(page, 2);
    const entryId = await setLtEntry(page, 1, 'Jane Doe', 'Creative Director');
    await page.selectOption('#alt-2-entry-picker', entryId);

    await page.click('#alt-1-entry-edit');
    await page.fill('#alt-1-info', 'Chief Creative Officer');
    await page.click('#alt-1-entry-edit'); // save

    await expect(page.locator('#alt-2-info')).toHaveValue('Chief Creative Officer');
  });

  test('7. LT2: editing the left side does not affect the right side, and vice versa', async ({ page }) => {
    await expandPanel(page, 2);
    await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');

    await page.click('#alt-2-entry-edit');
    await expect(page.locator('#alt-2-right-entry-picker')).toBeEnabled();
    await expect(page.locator('#alt-2-right-name')).toBeDisabled();
    await page.fill('#alt-2-name', 'Jane Q. Doe');
    await page.click('#alt-2-entry-edit'); // save

    await expect(page.locator('#alt-2-name')).toHaveValue('Jane Q. Doe');
    await expect(page.locator('#alt-2-right-name')).toHaveValue('John Smith');
  });
});
