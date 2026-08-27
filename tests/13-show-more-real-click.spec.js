/**
 * Regression test for the "Show More" click-interception bug, and for the
 * two-level disclosure it's nested inside (restored to match the legacy
 * control panel — see the comment above #global-more-toggle in
 * control-panel-modular.html).
 *
 * History: #global-more-toggle and #global-more-settings were originally
 * nested inside #global-configuration (a ".hidable" accordion panel
 * collapsed to max-height:0 by default) but a missing closing </div> made
 * #global-configuration swallow ALL later content, not just Show More —
 * trapping the toggle button, its tabbed panel, and the preview
 * enable/disable checkbox where a real mouse click could never reach them.
 * That was fixed at the time by de-nesting Show More into a sibling that
 * was always reachable regardless of the main accordion's state — which
 * fixed the click-interception bug but introduced a different regression:
 * "Show More" (and everything under it — the CSS scoped to
 * #global-configuration for its layout, the theme dropdown, etc.) became
 * permanently visible/reachable with no relationship to the main "+/-"
 * accordion at all, unlike every other panel in the app and unlike the
 * legacy control panel's actual behavior.
 *
 * The current structure restores correct nesting (Show More only
 * reachable once Main Settings is expanded, closing Main Settings
 * collapses Show More with it) while keeping the original fix's real
 * insight: the closing tag must be in the right place, and
 * ensureGlobalConfigExpanded()/collapseGlobalConfigIfNotPinned() let
 * "Show More" grow/shrink #global-configuration's own height dynamically
 * so a real click on #global-more-toggle still works without needing
 * `element.click()` dispatched from JS to bypass anything.
 *
 * This spec intentionally uses page.click() (a real, actionability-checked
 * mouse click) instead of JS-dispatched clicks, and does NOT pass
 * ?noPreview=1, so it exercises the exact path a real operator hits.
 */

const { test, expect } = require('@playwright/test');
const { waitForPanels } = require('./helpers');

const MAIN_ACCORDION = '#alt-main-config-content > label.accordion';

test.describe('Show More panel (real mouse interaction)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/lower%20thirds/control-panel-modular.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await waitForPanels(page);
  });

  test('1. #global-more-toggle is not reachable until Main Settings is expanded', async ({ page }) => {
    // A real click must fail/time out while the ancestor accordion is
    // collapsed — this is the two-level disclosure working as intended,
    // not a bug (see history above).
    await expect(page.locator('#global-more-toggle')).not.toBeInViewport();
    await expect(async () => {
      await page.click('#global-more-toggle', { timeout: 500 });
    }).rejects.toThrow();
  });

  test('2. Expanding Main Settings, then a real click on #global-more-toggle, opens the panel', async ({ page }) => {
    const morePanel = page.locator('#global-more-settings');

    await page.click(MAIN_ACCORDION);
    // Real mouse click — must not be intercepted by a sibling/ancestor.
    await page.click('#global-more-toggle');

    await expect(morePanel).toBeVisible();
  });

  test('3. Tabs inside the opened panel are clickable and switch content', async ({ page }) => {
    await page.click(MAIN_ACCORDION);
    await page.click('#global-more-toggle');

    const customsTab = page.locator('.global-tablinks[data-tab="customs"]');
    await customsTab.click();
    await expect(customsTab).toHaveClass(/active/);
    await expect(page.locator('#global-tab-customs')).toBeVisible();
  });

  test('4. Enabling the preview checkbox actually shows the preview window', async ({ page }) => {
    await page.click(MAIN_ACCORDION);
    await page.click('#global-more-toggle');

    // The checkbox itself is visually hidden behind a custom icon (like
    // every other .checkbox-storable in this app) — force the click
    // through to it rather than requiring native visibility.
    await page.locator('#set-preview').check({ force: true });

    await expect(page.locator('#alt-preview')).not.toHaveClass(/hide/);
  });

  test('5. Collapsing Main Settings collapses Show More along with it', async ({ page }) => {
    await page.click(MAIN_ACCORDION);
    await page.click('#global-more-toggle');
    await expect(page.locator('#global-more-settings')).toBeVisible();

    await page.click(MAIN_ACCORDION);

    // .hidable transitions max-height over 0.2s — wait it out before
    // measuring, or the box is caught mid-collapse.
    await expect
      .poll(async () => (await page.locator('#global-configuration').boundingBox()).height)
      .toBe(0);
  });
});
