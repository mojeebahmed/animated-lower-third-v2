/**
 * Regression coverage for bugs found during the first round of manual
 * testing (see TESTING-LOG.md) — one test per fix, so each stays pinned
 * even after the log entry itself is cleared out.
 */

const { test, expect } = require('@playwright/test');
const {
  BROWSER_SOURCE,
  openControlPanel,
  expandPanel,
  setLtEntry,
  setLtRightEntry,
} = require('./helpers');

async function openBrowserSource(page) {
  const source = await page.context().newPage();
  await source.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
  await source.waitForLoadState('networkidle', { timeout: 20000 });
  return source;
}

test.describe('Round 1 manual-testing fixes', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
  });

  test('1. clean-slide (4th style) is reachable from the style spinner', async ({ page }) => {
    await expandPanel(page, 1);
    await expect(page.locator('#alt-1-style')).toHaveAttribute('max', '4');

    await page.evaluate(() => {
      const el = document.getElementById('alt-1-style');
      el.value = '4';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const raw = await page.evaluate(() => localStorage.getItem('lt_su_slot-1'));
    expect(raw).toContain('"styleId":"clean-slide"');
  });

  test('2. The library "add" action-bar does not disturb the logo/picker alignment (LT1)', async ({ page }) => {
    await expandPanel(page, 1);
    // The action-bar must be a sibling BEFORE .person-edit-group, not
    // nested inside .textfields-container — nesting it there pushed the
    // picker row down while the sibling .logo-container (part of the same
    // flex row) stayed at the top, visually detaching the logo from the
    // picker it belongs next to.
    const order = await page.evaluate(() => {
      const fec = document.querySelector('#alt_1 .first-edit-container');
      return Array.from(fec.children).map((c) => c.className);
    });
    expect(order[0]).toContain('library-action-bar');
    expect(order[1]).toContain('person-edit-group');
  });

  test('3+4. LT2 has no alignment control; left/right people render on opposite sides', async ({ page }) => {
    await expandPanel(page, 2);
    await expect(page.locator('#alt_2 .align-toggle')).toHaveCount(0);

    const source = await openBrowserSource(page);
    await page.locator('#lower-thirds-masterswitch').check({ force: true });
    await page.locator('#lower-thirds-switch2').check({ force: true });
    await setLtEntry(page, 2, 'Alice', 'Designer');
    await setLtRightEntry(page, 2, 'Bob', 'Developer');

    await expect
      .poll(async () => await source.locator('#lower-third-2 .tp-left .tp-name').textContent())
      .toBe('Alice');

    const leftBox = await source.locator('#lower-third-2 .tp-left').boundingBox();
    const rightBox = await source.locator('#lower-third-2 .tp-right').boundingBox();
    expect(leftBox.x).toBeLessThan(rightBox.x);
    expect(rightBox.x - (leftBox.x + leftBox.width)).toBeGreaterThan(100);

    await source.close();
  });

  test('5. LT2 logo checkbox hides/shows BOTH sides\' logo preview in the control panel', async ({ page }) => {
    await expandPanel(page, 2);

    await page.evaluate(() => {
      const el = document.getElementById('alt-2-logo');
      el.checked = false;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const hidden = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#alt_2 .logo-container')).map((el) =>
        el.classList.contains('hide')
      )
    );
    expect(hidden).toEqual([true, true]);

    await page.evaluate(() => {
      const el = document.getElementById('alt-2-logo');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const visible = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#alt_2 .logo-container')).map((el) =>
        el.classList.contains('hide')
      )
    );
    expect(visible).toEqual([false, false]);
  });

  test('6. Border visibility toggle actually enables/disables the render border (LT1)', async ({ page }) => {
    await expandPanel(page, 1);
    const source = await openBrowserSource(page);
    await page.locator('#lower-thirds-masterswitch').check({ force: true });
    await page.locator('#lower-thirds-switch1').check({ force: true });
    await setLtEntry(page, 1, 'Alice', 'Engineer');

    const frame = () => source.locator('[data-slot-id="slot-1"]');
    await expect
      .poll(async () => await frame().evaluate((el) => getComputedStyle(el).getPropertyValue('--slot-border_thickness_amount').trim()))
      .toBe('0rem');

    await page.evaluate(() => {
      const el = document.getElementById('alt-1-border-thickness');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect
      .poll(async () => await frame().evaluate((el) => getComputedStyle(el).getPropertyValue('--slot-border_thickness_amount').trim()))
      .not.toBe('0rem');

    // The bug: the twin "border enabled" checkboxes (thickness/color) were
    // OR'd together on every sync, so unchecking one alone was immediately
    // forced back on by the other still being checked — the border could
    // never actually be turned off again after being turned on once.
    await page.evaluate(() => {
      const el = document.getElementById('alt-1-border-thickness');
      el.checked = false;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(page.locator('#alt-1-border-thickness')).not.toBeChecked();
    await expect
      .poll(async () => await frame().evaluate((el) => getComputedStyle(el).getPropertyValue('--slot-border_thickness_amount').trim()))
      .toBe('0rem');

    await source.close();
  });

  test('7. Logo setting re-enables after leaving style-2 without a page reload (LT1)', async ({ page }) => {
    await expandPanel(page, 1);

    // Switch to style 2 (no logo) — logo setting should disable.
    await page.evaluate(() => {
      const el = document.getElementById('alt-1-style');
      el.value = '2';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(page.locator('#alt-1-logo')).toBeDisabled();
    await expect(page.locator('#alt_1 .logo-container').first()).toHaveClass(/hide/);

    // Switch to a different style — the bug: this never re-ran the
    // logo-container visibility sync (only bound to the mount-time call
    // and the checkbox's own "change" event, neither of which fire from a
    // direct property assignment inside applyStyleRestrictionsLocal), so
    // the logo stayed disabled/hidden until a full reload.
    await page.evaluate(() => {
      const el = document.getElementById('alt-1-style');
      el.value = '1';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(page.locator('#alt-1-logo')).not.toBeDisabled();
    await expect(page.locator('#alt_1 .logo-container').first()).not.toHaveClass(/hide/);
  });
});
