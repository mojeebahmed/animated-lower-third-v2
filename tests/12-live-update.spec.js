/**
 * Checklist: Live Update (cross-page)
 *
 * Verifies that changes in the control panel propagate to the browser source
 * immediately via BroadcastChannel + localStorage relay, without requiring a
 * LT toggle.
 *
 * IMPORTANT: Both pages are opened in the SAME browser context so they share
 * the same origin storage and BroadcastChannel namespace (matching the real-
 * world setup where OBS docks and browser sources share one CEF context).
 */

const { test, expect } = require('@playwright/test');
const { BROWSER_SOURCE } = require('./helpers');

const CP_URL = '/lower%20thirds/control-panel-modular.html?noPreview=1';

test.describe('Live Update', () => {
  test.setTimeout(50000);

  /** Open both pages in the SAME browser context for shared BroadcastChannel. */
  async function setupBothPages(browser) {
    // Shared context = same origin storage = BroadcastChannel works between tabs.
    const ctx = await browser.newContext({ baseURL: 'http://127.0.0.1:8937' });

    const cpPage = await ctx.newPage();
    await cpPage.goto(`http://127.0.0.1:8937${CP_URL}`);
    await cpPage.evaluate(() => localStorage.clear());
    await cpPage.reload();
    await cpPage.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });

    const bsPage = await ctx.newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    // Fill name + info and enable both switches
    await cpPage.evaluate(() => {
      const fire = (el, ...events) => events.forEach(e => el.dispatchEvent(new Event(e, { bubbles: true })));
      const n = document.getElementById('alt-1-name');
      const i = document.getElementById('alt-1-info');
      const msw = document.getElementById('lower-thirds-masterswitch');
      const sw  = document.getElementById('lower-thirds-switch1');
      n.value = 'Jane Doe'; fire(n, 'input', 'change');
      i.value = 'Director';  fire(i, 'input', 'change');
      msw.checked = true; fire(msw, 'change');
      sw.checked  = true; fire(sw,  'change');
    });
    await bsPage.waitForTimeout(400);
    return { cpPage, bsPage, ctx };
  }

  test('1. CSS size var updates on browser source when control panel size changes', async ({ browser }) => {
    const { cpPage, bsPage, ctx } = await setupBothPages(browser);

    const varBefore = await bsPage.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--alt-1-size').trim()
    );

    await cpPage.evaluate(() => {
      const el = document.getElementById('alt-1-size');
      el.value = '30';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await bsPage.waitForTimeout(400);

    const varAfter = await bsPage.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--alt-1-size').trim()
    );

    expect(varAfter).toBe('30px');
    expect(varBefore).not.toBe(varAfter);

    await ctx.close();
  });

  test('2. Text content updates on browser source when name/info changes', async ({ browser }) => {
    const { cpPage, bsPage, ctx } = await setupBothPages(browser);

    const nameBefore = await bsPage.evaluate(() => {
      const el = document.querySelector('#lower-third-1 .sp-name');
      return el ? el.textContent : null;
    });

    await cpPage.evaluate(() => {
      const fire = (el, ...evts) => evts.forEach(e => el.dispatchEvent(new Event(e, { bubbles: true })));
      const n = document.getElementById('alt-1-name');
      n.value = 'Bob Smith'; fire(n, 'input', 'change');
      const i = document.getElementById('alt-1-info');
      i.value = 'CEO'; fire(i, 'input', 'change');
    });
    await bsPage.waitForTimeout(400);

    const nameAfter = await bsPage.evaluate(() => {
      const el = document.querySelector('#lower-third-1 .sp-name');
      return el ? el.textContent : null;
    });

    expect(nameBefore).toBe('Jane Doe');
    expect(nameAfter).toBe('Bob Smith');

    await ctx.close();
  });

  test('3. Style class updates on browser source when style changes', async ({ browser }) => {
    const { cpPage, bsPage, ctx } = await setupBothPages(browser);

    const classesBefore = await bsPage.evaluate(() => {
      const el = document.querySelector('#lower-third-1');
      return el ? el.className : '';
    });

    await cpPage.evaluate(() => {
      const el = document.getElementById('alt-1-style');
      el.readOnly = false;
      el.value = '2';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await bsPage.waitForTimeout(400);

    const classesAfter = await bsPage.evaluate(() => {
      const el = document.querySelector('#lower-third-1');
      return el ? el.className : '';
    });

    expect(classesBefore).toContain('style-1');
    expect(classesAfter).toContain('style-2');

    await ctx.close();
  });

  test('4. Margin CSS vars update on browser source when margins change', async ({ browser }) => {
    const { cpPage, bsPage, ctx } = await setupBothPages(browser);

    await cpPage.evaluate(() => {
      const el = document.getElementById('alt-1-margin-h');
      el.value = '10';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await bsPage.waitForTimeout(400);

    const marginH = await bsPage.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--alt-1-margin-h').trim()
    );

    expect(marginH).toBe('10rem');

    await ctx.close();
  });

  test('5. Color CSS vars update on browser source when color changes', async ({ browser }) => {
    const { cpPage, bsPage, ctx } = await setupBothPages(browser);

    await cpPage.evaluate(() => {
      const el = document.getElementById('alt-1-style-color-1');
      el.value = 'FF0000';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await bsPage.waitForTimeout(400);

    const color1 = await bsPage.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--alt-1-style-color-1').trim()
    );

    expect(color1).toBe('#FF0000');

    await ctx.close();
  });
});
