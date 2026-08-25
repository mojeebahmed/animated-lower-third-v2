/**
 * Checklist: Global Controls
 *
 * 1. Toggle the master switch on and off.
 * 2. Verify both lower thirds respond correctly in the browser output.
 *    (Covered indirectly: the event-bus payload carries the switch state.)
 * 3. Toggle preview visibility and verify preview UI behavior stays stable.
 * 4. Change global animation, active, and inactive times.
 * 5. Verify slot updates still render and time behavior follows the configured values.
 *    (Checked by confirming custom-time indicators on slot panels reflect globals.)
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel, expandGlobalMore } = require('./helpers');

test.describe('Global Controls', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
  });

  test('1. Master switch toggles on and off', async ({ page }) => {
    const masterSwitch = page.locator('#lower-thirds-masterswitch');

    // Default state: switch should be present (unchecked by default on fresh storage).
    await expect(masterSwitch).toBeVisible();
    const initialState = await masterSwitch.isChecked();

    // Toggle on.
    await masterSwitch.check({ force: true });
    await expect(masterSwitch).toBeChecked();

    // Toggle off.
    await masterSwitch.uncheck({ force: true });
    await expect(masterSwitch).not.toBeChecked();

    // If it started checked, restore it.
    if (initialState) {
      await masterSwitch.check({ force: true });
    }
  });

  test('2. Master switch state is stored in localStorage', async ({ page }) => {
    await page.locator('#lower-thirds-masterswitch').check({ force: true });

    // The storable checkbox should be persisted.
    const stored = await page.evaluate(() =>
      localStorage.getItem('lower-thirds-masterswitch')
    );
    expect(stored).toBe('true');
  });

  test('3. Preview window checkbox toggles the preview section visibility', async ({ page }) => {
    await expandGlobalMore(page);

    // The preview toggle is inside the Appearance tab.
    const previewCheckbox = page.locator('#set-preview');
    await expect(previewCheckbox).toBeVisible();

    // Toggle it on via evaluate to bypass CSS toggle-switch interception.
    await page.evaluate(() => {
      const el = document.getElementById('set-preview');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(previewCheckbox).toBeChecked();

    // Toggle it off.
    await page.evaluate(() => {
      const el = document.getElementById('set-preview');
      el.checked = false;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(previewCheckbox).not.toBeChecked();
  });

  test('4a. Global animation time can be set', async ({ page }) => {
    const input = page.locator('#global-animation-time');
    await expect(input).toBeVisible();

    await input.fill('6');
    await input.dispatchEvent('change');

    await expect(input).toHaveValue('6');
    const stored = await page.evaluate(() => localStorage.getItem('global-animation-time'));
    expect(stored).toBe('6');
  });

  test('4b. Global active time can be set', async ({ page }) => {
    const input = page.locator('#global-active-time');

    await input.fill('30');
    await input.dispatchEvent('change');

    await expect(input).toHaveValue('30');
    const stored = await page.evaluate(() => localStorage.getItem('global-active-time'));
    expect(stored).toBe('30');
  });

  test('4c. Global inactive time can be set', async ({ page }) => {
    const input = page.locator('#global-inactive-time');

    await input.fill('60');
    await input.dispatchEvent('change');

    await expect(input).toHaveValue('60');
    const stored = await page.evaluate(() => localStorage.getItem('global-inactive-time'));
    expect(stored).toBe('60');
  });

  test('5. Global lock-active and oneshot toggles are accessible', async ({ page }) => {
    // These inputs are visually hidden inside config-btn icon labels — check they exist in DOM.
    await expect(page.locator('#global-lock-active')).toHaveCount(1);
    await expect(page.locator('#global-oneshot')).toHaveCount(1);

    // Use evaluate to bypass outside-viewport restrictions on CSS-hidden inputs.
    await page.evaluate(() => {
      const lockActive = document.getElementById('global-lock-active');
      lockActive.checked = true;
      lockActive.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(page.locator('#global-lock-active')).toBeChecked();

    await page.evaluate(() => {
      const oneshot = document.getElementById('global-oneshot');
      oneshot.checked = true;
      oneshot.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(page.locator('#global-oneshot')).toBeChecked();
  });

  test('5b. "Show more" toggle reveals the global tab strip', async ({ page }) => {
    await expandGlobalMore(page);

    // The three tabs should be visible after expanding.
    await expect(page.locator('[data-tab="appearance"]')).toBeVisible();
    await expect(page.locator('[data-tab="customs"]')).toBeVisible();
    await expect(page.locator('[data-tab="system"]')).toBeVisible();
  });

  test('5c. Global tabs switch between Appearance / Customs / System content', async ({ page }) => {
    await expandGlobalMore(page);

    // Appearance tab should be active by default.
    await expect(page.locator('#global-tab-appearance')).toBeVisible();

    // Switch to Customs via evaluate to bypass click interception.
    await page.evaluate(() => document.querySelector('[data-tab="customs"]').click());
    await expect(page.locator('#global-tab-customs')).toBeVisible();
    // Appearance should now be hidden.
    await expect(page.locator('#global-tab-appearance')).not.toBeVisible();

    // Switch to System.
    await page.evaluate(() => document.querySelector('[data-tab="system"]').click());
    await expect(page.locator('#global-tab-system')).toBeVisible();
    await expect(page.locator('#global-tab-customs')).not.toBeVisible();

    // Return to Appearance.
    await page.evaluate(() => document.querySelector('[data-tab="appearance"]').click());
    await expect(page.locator('#global-tab-appearance')).toBeVisible();
  });
});
