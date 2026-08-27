/**
 * Regression coverage for the second round of manual-testing fixes to the
 * Main Settings section (see TESTING-LOG.md).
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel, expandPanel, setLtEntry, saveMemorySlot, BROWSER_SOURCE } = require('./helpers');

const MAIN_ACCORDION = '#alt-main-config-content > label.accordion';

function forceToggle(page, id, checked) {
  return page.evaluate(
    ({ id, checked }) => {
      const el = document.getElementById(id);
      el.checked = checked;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    },
    { id, checked }
  );
}

test.describe('Main Settings fixes (round 2)', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
  });

  test('1. Main Settings gets the blue "active" highlight when the master switch is on', async ({ page }) => {
    const mainConfig = page.locator('#alt-main-config-content');
    await expect(mainConfig).not.toHaveClass(/active/);

    await forceToggle(page, 'lower-thirds-masterswitch', true);
    await expect(mainConfig).toHaveClass(/active/);

    await forceToggle(page, 'lower-thirds-masterswitch', false);
    await expect(mainConfig).not.toHaveClass(/active/);
  });

  test('2. set-slot-numbers hides/shows every .slot-number', async ({ page }) => {
    await page.click(MAIN_ACCORDION);
    await page.click('#global-more-toggle');

    const firstSlotNumber = page.locator('#alt-1-memory-slots li').first().locator('.slot-number');
    await expect(firstSlotNumber).not.toHaveClass(/hide/);

    await forceToggle(page, 'set-slot-numbers', true);
    await expect(firstSlotNumber).toHaveClass(/hide/);

    await forceToggle(page, 'set-slot-numbers', false);
    await expect(firstSlotNumber).not.toHaveClass(/hide/);
  });

  test('3. set-switch-position adds/removes switch-left on switches, drag handles, and the main title', async ({ page }) => {
    await page.click(MAIN_ACCORDION);
    await page.click('#global-more-toggle');

    await forceToggle(page, 'set-switch-position', true);
    await expect(page.locator('.main-title').first()).toHaveClass(/switch-left/);
    await expect(page.locator('#alt_1 .drag-handle')).toHaveClass(/switch-left/);
    const anySwitch = page.locator('.switch').first();
    await expect(anySwitch).toHaveClass(/switch-left/);

    await forceToggle(page, 'set-switch-position', false);
    await expect(page.locator('.main-title').first()).not.toHaveClass(/switch-left/);
    await expect(page.locator('#alt_1 .drag-handle')).not.toHaveClass(/switch-left/);
  });

  test('4. set-tooltips shows a resolved Content Library entry on a stored slot, and only on stored slots', async ({ page }) => {
    await expandPanel(page, 1);
    const entryId = await setLtEntry(page, 1, 'Jane Tooltip', 'QA Lead');
    await saveMemorySlot(page, 'alt-1-slot-1');

    await page.click(MAIN_ACCORDION);
    await page.click('#global-more-toggle');
    await forceToggle(page, 'set-tooltips', true);

    const storedTooltip = page.locator('#alt-1-slot-1 .tooltiptext');
    await expect(storedTooltip).toBeAttached();
    await expect(storedTooltip).toContainText('Jane Tooltip');
    await expect(storedTooltip).toContainText('QA Lead');

    await expect(page.locator('#alt-1-slot-2 .tooltiptext')).toHaveCount(0);

    // Editing the entry in the Library updates the tooltip live.
    await page.evaluate((id) => {
      const raw = localStorage.getItem('globals.library.entries');
      const entries = JSON.parse(raw);
      entries.find((e) => e.id === id).info = 'Senior QA Lead';
      localStorage.setItem('globals.library.entries', JSON.stringify(entries));
      window.dispatchEvent(new CustomEvent('library:changed'));
    }, entryId);
    await expect(storedTooltip).toContainText('Senior QA Lead');

    await forceToggle(page, 'set-tooltips', false);
    await expect(page.locator('#alt-1-slot-1 .tooltiptext')).toHaveCount(0);
  });

  test('5. Default Logos bank has exactly 2 slots (LT1, LT2), each with a baked-in fallback image', async ({ page }) => {
    await page.click(MAIN_ACCORDION);
    await page.click('#global-more-toggle');
    await page.click('.global-tablinks[data-tab="customs"]');

    await expect(page.locator('.logos-options .logo-container')).toHaveCount(2);
    await expect(page.locator('#alt-1-logo-default')).toHaveAttribute('src', /logo_1\.png/);
    await expect(page.locator('#alt-2-logo-default')).toHaveAttribute('src', /logo_2\.png/);
  });

  test('6. Global animation time ("in-out") is used as a fallback when a slot has no override', async ({ page }) => {
    const source = await page.context().newPage();
    await source.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await source.waitForLoadState('networkidle', { timeout: 20000 });

    await page.click(MAIN_ACCORDION);
    await page.fill('#global-animation-time', '9');
    await page.locator('#global-animation-time').dispatchEvent('change');

    await expandPanel(page, 1);
    await page.locator('#lower-thirds-masterswitch').check({ force: true });
    await page.locator('#lower-thirds-switch1').check({ force: true });
    await setLtEntry(page, 1, 'Alice', 'Engineer');

    await expect
      .poll(async () =>
        source.locator('[data-slot-id="slot-1"]').evaluate((el) =>
          getComputedStyle(el).getPropertyValue('--slot-animation-time').trim()
        )
      )
      .toBe('9s');

    await source.close();
  });
});
