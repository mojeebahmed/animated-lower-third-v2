/**
 * Checklist: Setup
 *
 * 1. Open lower thirds/control-panel-modular.html.
 * 2. Open lower thirds/browser-source-modular.html as the paired browser source.
 * 3. Verify both pages load without console errors.
 * 4. Verify default LT1 and LT2 panels appear in the control panel.
 */

const { test, expect } = require('@playwright/test');
const { CONTROL_PANEL, BROWSER_SOURCE, openControlPanel } = require('./helpers');

test.describe('Setup', () => {
  test('1. Control panel loads without JS errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await openControlPanel(page);

    expect(errors).toHaveLength(0);
  });

  test('2. Browser source loads without JS errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(BROWSER_SOURCE);
    // Browser source mounts its own runtime; wait for the body to settle.
    await page.waitForLoadState('networkidle', { timeout: 15000 });

    expect(errors).toHaveLength(0);
  });

  test('3. Both pages load without console errors (combined run)', async ({ browser }) => {
    const cpErrors = [];
    const bsErrors = [];

    const cpPage = await browser.newPage();
    cpPage.on('pageerror', (e) => cpErrors.push(e.message));
    await cpPage.goto(`http://127.0.0.1:8937${CONTROL_PANEL}`);
    await cpPage.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });

    const bsPage = await browser.newPage();
    bsPage.on('pageerror', (e) => bsErrors.push(e.message));
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 15000 });

    await cpPage.close();
    await bsPage.close();

    expect(cpErrors, 'Control panel JS errors').toHaveLength(0);
    expect(bsErrors, 'Browser source JS errors').toHaveLength(0);
  });

  test('4. Default LT1 and LT2 panels appear in the control panel', async ({ page }) => {
    await openControlPanel(page);

    // Both slot containers must be present and have their controller mounted.
    await expect(page.locator('#alt_1[data-controller-mounted="true"]')).toBeVisible();
    await expect(page.locator('#alt_2[data-controller-mounted="true"]')).toBeVisible();

    // LT1 is the single-person component; LT2 is the two-person component.
    await expect(page.locator('#alt-1-config-content')).toBeVisible();
    await expect(page.locator('#alt-2-config-content')).toBeVisible();

    // Each panel should display its panel key.
    const lt1Key = await page.locator('#alt_1').getAttribute('data-panel-key');
    const lt2Key = await page.locator('#alt_2').getAttribute('data-panel-key');
    expect(lt1Key).toBe('single-person');
    expect(lt2Key).toBe('two-person');
  });
});
