/**
 * Content Library — Phase 1 (CONTENT-LIBRARY-PLAN.md)
 *
 * CRUD-only coverage: a standalone collapsible section, independent of any
 * LT, storing entries in localStorage under "globals.library.entries". LT
 * slot integration (referencing these entries instead of free-typed text)
 * is a later phase and not covered here.
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel } = require('./helpers');

async function expandLibrary(page) {
  const content = page.locator('#library-content');
  const isOpen = await content.evaluate(el => !!el.style.maxHeight);
  if (!isOpen) {
    await page.click('#library-panel > .accordion');
    await page.waitForTimeout(150);
  }
}

async function addEntry(page, name, info) {
  await page.fill('#library-name-input', name);
  await page.fill('#library-info-input', info);
  await page.click('#library-save-btn');
}

// Hold-to-delete via a real mouse click sequence is flaky under Playwright's
// actionability checks for this element (see the investigation notes in
// git history for 17-content-library.spec.js) — dispatch the events directly
// instead, which is exactly what the app's own delete handler listens for.
async function holdDeleteEntry(page, index) {
  await page.evaluate((i) => {
    const btn = document.querySelectorAll('.library-entry')[i].querySelector('.library-entry-delete');
    btn.dispatchEvent(new Event('mousedown', { bubbles: true }));
  }, index);
  await page.waitForTimeout(700);
  await page.evaluate((i) => {
    const entries = document.querySelectorAll('.library-entry');
    const btn = (entries[i] || entries[0]).querySelector('.library-entry-delete');
    btn.dispatchEvent(new Event('mouseup', { bubbles: true }));
  }, index);
}

test.describe('Content Library', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandLibrary(page);
  });

  test('1. Starts empty with the empty-state message shown', async ({ page }) => {
    await expect(page.locator('#library-empty-message')).toBeVisible();
    await expect(page.locator('.library-entry')).toHaveCount(0);
  });

  test('2. Adding an entry shows it in the list and persists it', async ({ page }) => {
    await addEntry(page, 'Jane Doe', 'Creative Director');

    const entry = page.locator('.library-entry');
    await expect(entry).toHaveCount(1);
    await expect(entry).toContainText('Jane Doe');
    await expect(entry).toContainText('Creative Director');
    await expect(page.locator('#library-empty-message')).toBeHidden();

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('globals.library.entries')));
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ type: 'person', name: 'Jane Doe', info: 'Creative Director' });
    expect(stored[0].id).toBeTruthy();

    // The add form clears after a successful add.
    await expect(page.locator('#library-name-input')).toHaveValue('');
    await expect(page.locator('#library-info-input')).toHaveValue('');
  });

  test('3. Adding with both fields empty is a no-op', async ({ page }) => {
    await page.click('#library-save-btn');
    await expect(page.locator('.library-entry')).toHaveCount(0);
  });

  test('4. Clicking edit pre-fills the form and updates the entry in place', async ({ page }) => {
    await addEntry(page, 'Jane Doe', 'Creative Director');

    await page.click('.library-entry-edit');
    await expect(page.locator('#library-name-input')).toHaveValue('Jane Doe');
    await expect(page.locator('#library-info-input')).toHaveValue('Creative Director');
    await expect(page.locator('#library-cancel-btn')).toBeVisible();

    await page.fill('#library-info-input', 'Chief Creative Officer');
    await page.click('#library-save-btn');

    await expect(page.locator('.library-entry')).toHaveCount(1);
    await expect(page.locator('.library-entry')).toContainText('Chief Creative Officer');

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('globals.library.entries')));
    expect(stored).toHaveLength(1);
    expect(stored[0].info).toBe('Chief Creative Officer');
  });

  test('5. Cancel restores the add form without changing the entry', async ({ page }) => {
    await addEntry(page, 'Jane Doe', 'Creative Director');
    await page.click('.library-entry-edit');
    await page.fill('#library-name-input', 'Someone Else');
    await page.click('#library-cancel-btn');

    await expect(page.locator('#library-name-input')).toHaveValue('');
    await expect(page.locator('#library-cancel-btn')).toBeHidden();
    await expect(page.locator('.library-entry')).toContainText('Jane Doe');
  });

  test('6. Hold-to-delete removes the entry and updates storage', async ({ page }) => {
    await addEntry(page, 'Jane Doe', 'Creative Director');
    await addEntry(page, 'John Smith', 'Lead Engineer');
    await expect(page.locator('.library-entry')).toHaveCount(2);

    await holdDeleteEntry(page, 1);

    await expect(page.locator('.library-entry')).toHaveCount(1);
    await expect(page.locator('.library-entry')).toContainText('Jane Doe');

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('globals.library.entries')));
    expect(stored).toHaveLength(1);
    expect(stored[0].name).toBe('Jane Doe');
  });

  test('7. Entries persist across a reload', async ({ page }) => {
    await addEntry(page, 'Jane Doe', 'Creative Director');

    await page.reload();
    await page.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });
    await expandLibrary(page);

    await expect(page.locator('.library-entry')).toHaveCount(1);
    await expect(page.locator('.library-entry')).toContainText('Jane Doe');
  });
});
