/**
 * Content Library — Phase 2 (CONTENT-LIBRARY-PLAN.md)
 *
 * Browser-source resolution only: window.modularLowerThird.library exposes
 * getEntries()/resolveEntry(id), kept in sync with the control panel's
 * "globals.library.entries" storage key (same storage-event + poll pattern
 * as the custom-fonts sync). Nothing in the actual render path calls
 * resolveEntry() yet — no LT slot references a library entry until phase
 * 3/4 wires up the slot pickers — so this is tested directly against the
 * exposed API rather than through any visible LT behavior.
 */

const { test, expect } = require('@playwright/test');
const { BROWSER_SOURCE } = require('./helpers');

const CP_URL = '/lower%20thirds/control-panel-modular.html?noPreview=1';

test.describe('Content Library — browser source sync', () => {
  test.setTimeout(30000);

  async function setup(browser) {
    const ctx = await browser.newContext({ baseURL: 'http://127.0.0.1:8937' });
    const cpPage = await ctx.newPage();
    await cpPage.goto(`http://127.0.0.1:8937${CP_URL}`);
    await cpPage.evaluate(() => localStorage.clear());
    await cpPage.reload();
    await cpPage.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });
    await cpPage.click('#library-panel > .accordion');
    return { ctx, cpPage };
  }

  async function addEntry(cpPage, name, info) {
    await cpPage.fill('#library-name-input', name);
    await cpPage.fill('#library-info-input', info);
    await cpPage.click('#library-save-btn');
    await cpPage.waitForTimeout(100);
    return cpPage.evaluate(() => {
      const entries = JSON.parse(localStorage.getItem('globals.library.entries'));
      return entries[entries.length - 1].id;
    });
  }

  test('1. A pre-existing entry is resolvable on a fresh browser-source load', async ({ browser }) => {
    const { ctx, cpPage } = await setup(browser);
    const entryId = await addEntry(cpPage, 'Jane Doe', 'Creative Director');

    const bsPage = await ctx.newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    const resolved = await bsPage.evaluate((id) => window.modularLowerThird.library.resolveEntry(id), entryId);
    expect(resolved).toMatchObject({ name: 'Jane Doe', info: 'Creative Director' });

    await ctx.close();
  });

  test('2. resolveEntry() returns null for an unknown or empty id', async ({ browser }) => {
    const { ctx } = await setup(browser);
    const bsPage = await (await browser.newContext({ baseURL: 'http://127.0.0.1:8937' })).newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    expect(await bsPage.evaluate(() => window.modularLowerThird.library.resolveEntry('nope'))).toBeNull();
    expect(await bsPage.evaluate(() => window.modularLowerThird.library.resolveEntry(null))).toBeNull();
    expect(await bsPage.evaluate(() => window.modularLowerThird.library.resolveEntry(''))).toBeNull();

    await ctx.close();
  });

  test('3. Editing an entry while the browser source is open updates it live', async ({ browser }) => {
    const { ctx, cpPage } = await setup(browser);
    const entryId = await addEntry(cpPage, 'Jane Doe', 'Creative Director');

    const bsPage = await ctx.newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    await cpPage.click('.library-entry-edit');
    await cpPage.fill('#library-info-input', 'Chief Creative Officer');
    await cpPage.click('#library-save-btn');

    await expect
      .poll(() => bsPage.evaluate((id) => window.modularLowerThird.library.resolveEntry(id)?.info, entryId), {
        timeout: 3000
      })
      .toBe('Chief Creative Officer');

    await ctx.close();
  });

  test('4. Deleting an entry while the browser source is open resolves it to null', async ({ browser }) => {
    const { ctx, cpPage } = await setup(browser);
    const entryId = await addEntry(cpPage, 'Jane Doe', 'Creative Director');

    const bsPage = await ctx.newPage();
    await bsPage.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await bsPage.waitForLoadState('networkidle', { timeout: 20000 });

    await cpPage.evaluate(() => {
      document.querySelector('.library-entry-delete').dispatchEvent(new Event('mousedown', { bubbles: true }));
    });
    await cpPage.waitForTimeout(700);
    await cpPage.evaluate(() => {
      const btn = document.querySelector('.library-entry-delete');
      if (btn) btn.dispatchEvent(new Event('mouseup', { bubbles: true }));
    });

    await expect
      .poll(() => bsPage.evaluate((id) => window.modularLowerThird.library.resolveEntry(id), entryId), {
        timeout: 3000
      })
      .toBeNull();

    await ctx.close();
  });
});
