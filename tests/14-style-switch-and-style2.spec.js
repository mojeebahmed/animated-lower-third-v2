/**
 * Regression coverage for two items from MODULAR-VERIFICATION-RESULTS.md that,
 * on investigation, turned out to already be fixed by the current in-progress
 * refactor (not reproducible against the live code) — this spec locks that in
 * so a future change can't silently reintroduce them.
 *
 * 1. "Style changes don't re-trigger animation until toggle": switching a
 *    slot's style live (without touching its on/off switch) must immediately
 *    re-run the CSS entrance animation on the new style's elements.
 * 2. "Style 2 is showing the logo image, which is wrong": Style 2 ("Box
 *    Layout") deliberately has no logo slot; the logo element must stay
 *    display:none for that style even when the logo checkbox is enabled.
 */

const { test, expect } = require('@playwright/test');
const { BROWSER_SOURCE } = require('./helpers');

const CP_URL = '/lower%20thirds/control-panel-modular.html?noPreview=1';

test.describe('Style switching', () => {
  test.setTimeout(50000);

  async function setupBothPages(browser) {
    const ctx = await browser.newContext({ baseURL: 'http://127.0.0.1:8937' });

    const cpPage = await ctx.newPage();
    await cpPage.goto(`http://127.0.0.1:8937${CP_URL}`);
    await cpPage.evaluate(() => localStorage.clear());
    await cpPage.reload();
    await cpPage.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });

    const bsPage = await ctx.newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    await cpPage.evaluate(() => {
      const fire = (el, ...events) => events.forEach(e => el.dispatchEvent(new Event(e, { bubbles: true })));
      const n = document.getElementById('alt-1-name');
      const i = document.getElementById('alt-1-info');
      const logoCb = document.getElementById('alt-1-logo');
      const msw = document.getElementById('lower-thirds-masterswitch');
      const sw = document.getElementById('lower-thirds-switch1');
      n.value = 'Jane Doe'; fire(n, 'input', 'change');
      i.value = 'Director'; fire(i, 'input', 'change');
      if (logoCb) { logoCb.checked = true; fire(logoCb, 'change'); }
      msw.checked = true; fire(msw, 'change');
      sw.checked = true; fire(sw, 'change');
    });
    await bsPage.waitForTimeout(400);
    return { cpPage, bsPage, ctx };
  }

  test('1. Switching styles live re-triggers the entrance animation without toggling the switch', async ({ browser }) => {
    const { cpPage, bsPage, ctx } = await setupBothPages(browser);

    await cpPage.evaluate(() => {
      const el = document.getElementById('alt-1-style');
      el.value = '3';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await bsPage.waitForTimeout(200);

    const animState = await bsPage.evaluate(() => {
      const el = document.querySelector('#lower-third-1 .graph-2');
      const cs = getComputedStyle(el);
      return { name: cs.animationName, duration: cs.animationDuration };
    });

    expect(animState.name).not.toBe('none');
    expect(animState.duration).not.toBe('0s');

    await ctx.close();
  });

  test('2. Style 2 keeps the logo hidden even when the logo checkbox is enabled', async ({ browser }) => {
    const { cpPage, bsPage, ctx } = await setupBothPages(browser);

    await cpPage.evaluate(() => {
      const el = document.getElementById('alt-1-style');
      el.value = '2';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await bsPage.waitForTimeout(200);

    const logo = bsPage.locator('#lower-third-1 .logo');
    await expect(logo).toHaveCSS('display', 'none');

    await ctx.close();
  });
});
