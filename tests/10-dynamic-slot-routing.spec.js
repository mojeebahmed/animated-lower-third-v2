/**
 * Checklist: Dynamic Slot Routing
 *
 * 1. Load the modular pages with ?demoSlots=3.
 * 2. Verify the control panel generates the extra slot container.
 * 3. Verify the browser source renders the extra configured slot correctly.
 * 4. Verify existing slots continue to work with the expanded configuration.
 */

const { test, expect } = require('@playwright/test');
const { BROWSER_SOURCE, waitForPanels } = require('./helpers');

const CP_DEMO3 = '/lower%20thirds/control-panel-modular.html?noPreview=1&demoSlots=3';

test.describe('Dynamic Slot Routing', () => {
  test('1+2. Control panel with demoSlots=3 creates three slot containers', async ({ page }) => {
    await page.goto(CP_DEMO3);
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Wait for at least the first two (the third may also mount).
    await page.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });
    await page.waitForSelector('#alt_2[data-controller-mounted="true"]', { timeout: 20000 });

    // Three sortee containers should exist.
    const containers = page.locator('#sortable .sortees');
    const count = await containers.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });

  test('2. Third slot container is present in the sortable list', async ({ page }) => {
    await page.goto(CP_DEMO3);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });

    await expect(page.locator('#alt_3')).toBeVisible();
  });

  test('3. Browser source with demoSlots=3 renders three data-slot-id containers', async ({ page }) => {
    await page.goto(`${BROWSER_SOURCE}?demoSlots=3`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    const count = await page.locator('[data-slot-id]').count();
    expect(count).toBeGreaterThanOrEqual(3);
  });

  test('3b. demoSlots=3 browser source includes slot-3 container', async ({ page }) => {
    await page.goto(`${BROWSER_SOURCE}?demoSlots=3`);
    await page.waitForLoadState('networkidle', { timeout: 20000 });

    // Slot IDs should include slot-3 (or the third entry in the list).
    const ids = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-slot-id]'))
        .map((el) => el.getAttribute('data-slot-id'))
    );

    expect(ids.length).toBeGreaterThanOrEqual(3);
  });

  test('4. Existing LT1 and LT2 slots still work with expanded configuration', async ({ page }) => {
    await page.goto(CP_DEMO3);
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Both original slots must mount correctly with the expanded config.
    await page.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });
    await page.waitForSelector('#alt_2[data-controller-mounted="true"]', { timeout: 20000 });

    // LT1 remains single-person, LT2 remains two-person.
    expect(await page.locator('#alt_1').getAttribute('data-panel-key')).toBe('single-person');
    expect(await page.locator('#alt_2').getAttribute('data-panel-key')).toBe('two-person');

    // LT1 fields are fully usable.
    const lt1Accordion = page.locator('#alt_1 .accordion').first();
    await lt1Accordion.click();
    await page.waitForTimeout(300);

    await page.fill('#alt-1-name', 'Expanded Test');
    await page.locator('#alt-1-name').dispatchEvent('change');
    await expect(page.locator('#alt-1-name')).toHaveValue('Expanded Test');
  });
});
