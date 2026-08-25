/**
 * Checklist: Storage Migration
 *
 * 1. Run window.ControlPanelModularUtils.getStorageMigrationReport() in console.
 * 2. Backward-compatible alias getPhase5MigrationReport() returns the same report.
 * 3. Report includes both slot and global counters:
 *      scannedLegacyKeys, migratedLegacyKeys,
 *      scannedLegacyGlobalKeys, migratedLegacyGlobalKeys.
 * 4. Existing legacy data (e.g. alt-1-margin-h, theme) still restores correctly after reload.
 * 5. Change slot and global settings, reload, verify values persist via scoped keys
 *    with no behavior regression.
 */

const { test, expect } = require('@playwright/test');
const {
  CONTROL_PANEL,
  waitForPanels,
  openControlPanel,
  expandPanel,
  fillAndTrigger,
  setLtEntry,
} = require('./helpers');

test.describe('Storage Migration', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
  });

  test('1. getStorageMigrationReport() is callable and returns an object', async ({ page }) => {
    const report = await page.evaluate(() =>
      window.ControlPanelModularUtils &&
      typeof window.ControlPanelModularUtils.getStorageMigrationReport === 'function'
        ? window.ControlPanelModularUtils.getStorageMigrationReport()
        : null
    );

    expect(report).not.toBeNull();
    expect(typeof report).toBe('object');
  });

  test('2. getPhase5MigrationReport() returns the same shape as getStorageMigrationReport()', async ({ page }) => {
    const [r1, r2] = await page.evaluate(() => {
      var utils = window.ControlPanelModularUtils;
      if (!utils) return [null, null];
      var a = typeof utils.getStorageMigrationReport === 'function'
        ? utils.getStorageMigrationReport()
        : null;
      var b = typeof utils.getPhase5MigrationReport === 'function'
        ? utils.getPhase5MigrationReport()
        : null;
      return [a, b];
    });

    expect(r1).not.toBeNull();
    expect(r2).not.toBeNull();
    // The alias must return the same counter keys as the primary function.
    expect(Object.keys(r2 ?? {})).toEqual(expect.arrayContaining(Object.keys(r1 ?? {})));
  });

  test('3. Report contains all four required counter keys', async ({ page }) => {
    const keys = await page.evaluate(() => {
      var utils = window.ControlPanelModularUtils;
      if (!utils || typeof utils.getStorageMigrationReport !== 'function') return [];
      return Object.keys(utils.getStorageMigrationReport());
    });

    expect(keys).toContain('scannedLegacyKeys');
    expect(keys).toContain('migratedLegacyKeys');
    expect(keys).toContain('scannedLegacyGlobalKeys');
    expect(keys).toContain('migratedLegacyGlobalKeys');
  });

  test('3b. All counter values are non-negative integers', async ({ page }) => {
    const report = await page.evaluate(() => {
      var utils = window.ControlPanelModularUtils;
      return utils && typeof utils.getStorageMigrationReport === 'function'
        ? utils.getStorageMigrationReport()
        : null;
    });

    expect(report).not.toBeNull();
    for (const key of ['scannedLegacyKeys', 'migratedLegacyKeys', 'scannedLegacyGlobalKeys', 'migratedLegacyGlobalKeys']) {
      expect(typeof report[key]).toBe('number');
      expect(report[key]).toBeGreaterThanOrEqual(0);
    }
  });

  test('4. Legacy key "alt-1-margin-h" migrates correctly and restores on reload', async ({ page }) => {
    // Write a legacy key directly to localStorage. (alt-1-name/-info no longer
    // participate in this path — CONTENT-LIBRARY-PLAN.md phase 3 made them
    // derived, non-.storable display fields — so a plain .storable field is
    // the representative example here instead.)
    await page.evaluate(() => {
      localStorage.setItem('alt-1-margin-h', '13');
    });

    // Reload to trigger migration logic.
    await page.goto(CONTROL_PANEL);
    await waitForPanels(page);
    await expandPanel(page, 1);

    // The field must be populated (either via legacy read or migrated key).
    await expect(page.locator('#alt-1-margin-h')).toHaveValue('13');
  });

  test('5. Scoped key writes persist and survive a reload without regression', async ({ page }) => {
    await expandPanel(page, 1);

    const entryId = await setLtEntry(page, 1, 'Scoped Name', 'Scoped Info');
    await fillAndTrigger(page, '#global-animation-time', '7');

    // Reload without clearing storage.
    await page.goto(CONTROL_PANEL);
    await waitForPanels(page);
    await expandPanel(page, 1);

    await expect(page.locator('#alt-1-entry-picker')).toHaveValue(entryId);
    await expect(page.locator('#alt-1-name')).toHaveValue('Scoped Name');
    await expect(page.locator('#alt-1-info')).toHaveValue('Scoped Info');
    await expect(page.locator('#global-animation-time')).toHaveValue('7');
  });
});
