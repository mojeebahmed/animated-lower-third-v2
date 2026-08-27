/**
 * Regression coverage for custom font loading.
 *
 * Root cause: the "Custom Font" section (Show More > Customs) let an
 * operator save a font name + @font-face/@import CSS rule and pick it in a
 * slot's font dropdown, but the browser source only ever read the font
 * *name* into a --slot-font CSS variable — nothing injected the actual CSS
 * rule into the browser source's <head>, so the font silently fell back to
 * a system font.
 *
 * Fix: browser-source-modular.html now loads control-panel-storage-utils.js
 * and bootstrap-browser.js injects any saved custom font CSS on load, and
 * re-syncs on `storage` events (fired in the browser source's document
 * whenever the control panel — a different document — writes the font
 * keys) so fonts added while the browser source is already open apply
 * immediately too.
 */

const { test, expect } = require('@playwright/test');
const { BROWSER_SOURCE } = require('./helpers');

const CP_URL = '/lower%20thirds/control-panel-modular.html';

test.describe('Custom fonts', () => {
  test.setTimeout(30000);

  test('1. A font added while the browser source is open gets injected live', async ({ browser }) => {
    const ctx = await browser.newContext({ baseURL: 'http://127.0.0.1:8937' });

    const cpPage = await ctx.newPage();
    await cpPage.goto(`http://127.0.0.1:8937${CP_URL}`);
    await cpPage.evaluate(() => localStorage.clear());
    await cpPage.reload();
    await cpPage.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });

    const bsPage = await ctx.newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    // Show More is nested inside the main "+/-" accordion (matching
    // legacy) — it must be opened first for a real click on the toggle
    // to be able to reach it at all.
    await cpPage.click('#alt-main-config-content > label.accordion');
    await cpPage.click('#global-more-toggle');
    await cpPage.click('.global-tablinks[data-tab="customs"]');
    await cpPage.fill('#new-font-name', "'Regression Font', sans-serif");
    await cpPage.fill('#new-font-url', "@font-face { font-family: 'Regression Font'; src: local('Arial'); }");
    await cpPage.click('#add-new-font');

    // <style> elements render nothing, so Playwright's toContainText()
    // (which reads innerText) always sees "" here — assert on textContent.
    const styleTag = bsPage.locator('style[data-custom-font]');
    await expect(styleTag).toHaveCount(1, { timeout: 5000 });
    await expect
      .poll(() => styleTag.evaluate(el => el.textContent), { timeout: 5000 })
      .toContain('Regression Font');

    await ctx.close();
  });

  test('2. A previously-saved font is injected when the browser source loads fresh', async ({ browser }) => {
    const ctx = await browser.newContext({ baseURL: 'http://127.0.0.1:8937' });

    const cpPage = await ctx.newPage();
    await cpPage.goto(`http://127.0.0.1:8937${CP_URL}`);
    await cpPage.evaluate(() => localStorage.clear());
    await cpPage.reload();
    await cpPage.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });

    // Show More is nested inside the main "+/-" accordion (matching
    // legacy) — it must be opened first for a real click on the toggle
    // to be able to reach it at all.
    await cpPage.click('#alt-main-config-content > label.accordion');
    await cpPage.click('#global-more-toggle');
    await cpPage.click('.global-tablinks[data-tab="customs"]');
    await cpPage.fill('#new-font-name', "'Persisted Font', sans-serif");
    await cpPage.fill('#new-font-url', "@font-face { font-family: 'Persisted Font'; src: local('Arial'); }");
    await cpPage.click('#add-new-font');

    // Simulate OBS restarting the browser source: a brand new page, loaded
    // after the font was already saved, with no live event to react to.
    const bsPage = await ctx.newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    const styleTag = bsPage.locator('style[data-custom-font]');
    await expect(styleTag).toHaveCount(1, { timeout: 5000 });
    await expect
      .poll(() => styleTag.evaluate(el => el.textContent), { timeout: 5000 })
      .toContain('Persisted Font');

    await ctx.close();
  });
});
