/**
 * Regression coverage for the logo upload path/persistence bugs.
 *
 * Bug 1: okLogoPopup() guessed the picked file's final src as
 * "../logos/<filename>" instead of using its actual contents — only files
 * already sitting in the bundled logos/ folder under that exact name ever
 * resolved. Fix: read the file into a base64 data: URL (location-independent,
 * survives reload) via FileReader.readAsDataURL.
 *
 * Bug 2 (found while fixing #1): even a correctly-applied src never actually
 * persisted, because okLogoPopup used jQuery's $(el).change() to notify the
 * generic storable-save listener — jQuery only dispatches a synthetic event
 * for non-form elements like <img>, which never reaches the native
 * addEventListener("change", ...) that bindStorableSave() (control-panel-
 * utils.js) relies on. Fix: dispatch a real native "change" event instead.
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const { openControlPanel } = require('./helpers');

const SAMPLE_LOGO = path.join(__dirname, 'fixtures', 'sample-logo.png');

test.describe('Logo upload', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
  });

  test('1. Uploading an image from outside the logos/ folder applies as a data URL', async ({ page }) => {
    await page.evaluate(() => window.openLogoPopup('alt-1-logo-preview', 'alt-1-logo-default'));
    await page.setInputFiles('#logo-file', SAMPLE_LOGO);
    await page.evaluate(() => window.okLogoPopup('alt-1-logo-preview', 'alt-1-logo-default'));

    const src = await page.locator('#alt-1-logo-preview').getAttribute('src');
    expect(src).toMatch(/^data:image\//);
  });

  test('2. The uploaded logo persists across a reload', async ({ page }) => {
    await page.evaluate(() => window.openLogoPopup('alt-1-logo-preview', 'alt-1-logo-default'));
    await page.setInputFiles('#logo-file', SAMPLE_LOGO);
    await page.evaluate(() => window.okLogoPopup('alt-1-logo-preview', 'alt-1-logo-default'));

    const srcBefore = await page.locator('#alt-1-logo-preview').getAttribute('src');
    expect(srcBefore).toMatch(/^data:image\//);

    await page.reload();
    await page.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });

    const srcAfter = await page.locator('#alt-1-logo-preview').getAttribute('src');
    expect(srcAfter).toBe(srcBefore);
  });
});
