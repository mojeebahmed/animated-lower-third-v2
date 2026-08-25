/**
 * Regression test for the "Show More" click-interception bug.
 *
 * Root cause: #global-more-toggle and #global-more-settings were nested
 * inside #global-configuration (a ".hidable" accordion panel collapsed to
 * max-height:0 by default) due to a missing closing </div>. That trapped
 * the whole "Show More" panel — including the preview enable/disable
 * checkbox — so a real mouse click could never reach the button; only
 * `element.click()` dispatched from JS (as the old expandGlobalMore()
 * helper did) bypassed the layout entirely and masked the bug.
 *
 * This spec intentionally uses page.click() (a real, actionability-checked
 * mouse click) instead of JS-dispatched clicks, and does NOT pass
 * ?noPreview=1, so it exercises the exact path a real operator hits.
 */

const { test, expect } = require('@playwright/test');
const { waitForPanels } = require('./helpers');

test.describe('Show More panel (real mouse interaction)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/lower%20thirds/control-panel-modular.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await waitForPanels(page);
  });

  test('1. A real click on #global-more-toggle opens the panel', async ({ page }) => {
    const morePanel = page.locator('#global-more-settings');
    await expect(morePanel).toBeHidden();

    // Real mouse click — must not be intercepted by a sibling/ancestor.
    await page.click('#global-more-toggle');

    await expect(morePanel).toBeVisible();
  });

  test('2. Tabs inside the opened panel are clickable and switch content', async ({ page }) => {
    await page.click('#global-more-toggle');

    const customsTab = page.locator('.global-tablinks[data-tab="customs"]');
    await customsTab.click();
    await expect(customsTab).toHaveClass(/active/);
    await expect(page.locator('#global-tab-customs')).toBeVisible();
  });

  test('3. Enabling the preview checkbox actually shows the preview window', async ({ page }) => {
    await page.click('#global-more-toggle');

    const setPreview = page.locator('#set-preview');
    await setPreview.check();

    await expect(page.locator('#alt-preview')).not.toHaveClass(/hide/);
  });
});
