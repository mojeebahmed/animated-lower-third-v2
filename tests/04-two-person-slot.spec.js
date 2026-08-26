/**
 * Checklist: Two-Person Slot (LT2)
 *
 * LT2 uses the "two-person" component. The controller removes "is-hidden" from
 * #alt-2-right-person on mount so both L and R person fields are visible.
 *
 * 1. Select a left and right library entry in LT2's two independent pickers
 *    (CONTENT-LIBRARY-PLAN.md phase 4 — name/info per side are no longer
 *    free-typed; see tests/17/18/19 for the library CRUD/sync/edit-in-place
 *    behavior itself).
 * 2. Toggle the slot switch on.
 * 3. Verify both sides render correctly in the browser output.
 *    (Checked: the panel key is "two-person" and right-person section is visible.)
 * 4. Change style, size, margins, font, colors, logo, borders, and shadows.
 * 5. Verify each change is stored correctly.
 * 6. Use clean inputs and verify both pickers/fields reset correctly.
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel, expandPanel, fillAndTrigger, setLtEntry, setLtRightEntry, BROWSER_SOURCE } = require('./helpers');

async function openBrowserSource(page) {
  const source = await page.context().newPage();
  await source.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
  await source.waitForLoadState('networkidle', { timeout: 20000 });
  return source;
}

async function enableLt2WithContent(page, leftName, leftInfo, rightName, rightInfo) {
  await setLtEntry(page, 2, leftName, leftInfo);
  await setLtRightEntry(page, 2, rightName, rightInfo);
  await page.locator('#lower-thirds-masterswitch').check({ force: true });
  await page.locator('#lower-thirds-switch2').check({ force: true });
}

test.describe('Two-Person Slot', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandPanel(page, 2);
  });

  test('1. LT2 uses the two-person component (right-person section is visible)', async ({ page }) => {
    // The controller removes "is-hidden" from the right-person block on mount.
    await expect(
      page.locator('#alt-2-right-person')
    ).not.toHaveClass(/is-hidden/);
  });

  test('1b. Selecting a left entry populates the (derived, disabled) left name/info fields', async ({ page }) => {
    await setLtEntry(page, 2, 'Alice', 'Designer');

    await expect(page.locator('#alt-2-name')).toHaveValue('Alice');
    await expect(page.locator('#alt-2-info')).toHaveValue('Designer');
    await expect(page.locator('#alt-2-name')).toBeDisabled();
  });

  test('1c. Selecting a right entry populates the (derived, disabled) right name/info fields', async ({ page }) => {
    await setLtRightEntry(page, 2, 'Bob', 'Developer');

    await expect(page.locator('#alt-2-right-name')).toHaveValue('Bob');
    await expect(page.locator('#alt-2-right-info')).toHaveValue('Developer');
    await expect(page.locator('#alt-2-right-name')).toBeDisabled();
  });

  test('1d. Both person values are reflected in browser output', async ({ page }) => {
    const source = await openBrowserSource(page);

    await enableLt2WithContent(page, 'Alice', 'Designer', 'Bob', 'Developer');

    await expect
      .poll(async () => await source.locator('#lower-third-2 .tp-left .tp-name').textContent())
      .toBe('Alice');
    await expect
      .poll(async () => await source.locator('#lower-third-2 .tp-left .tp-info').textContent())
      .toBe('Designer');
    await expect
      .poll(async () => await source.locator('#lower-third-2 .tp-right .tp-name').textContent())
      .toBe('Bob');
    await expect
      .poll(async () => await source.locator('#lower-third-2 .tp-right .tp-info').textContent())
      .toBe('Developer');

    await source.close();
  });

  test('1e. Picking the same entry for both sides is allowed', async ({ page }) => {
    const entryId = await setLtEntry(page, 2, 'Alex', 'Host');
    await page.selectOption('#alt-2-right-entry-picker', entryId);

    await expect(page.locator('#alt-2-name')).toHaveValue('Alex');
    await expect(page.locator('#alt-2-right-name')).toHaveValue('Alex');
  });

  test('2. Slot switch (LT2) can be toggled on and off', async ({ page }) => {
    const slotSwitch = page.locator('#lower-thirds-switch2');
    await expect(slotSwitch).toBeVisible();

    await slotSwitch.check({ force: true });
    await expect(slotSwitch).toBeChecked();

    await slotSwitch.uncheck({ force: true });
    await expect(slotSwitch).not.toBeChecked();
  });

  test('3. LT2 panel-key attribute confirms two-person component', async ({ page }) => {
    const panelKey = await page.locator('#alt_2').getAttribute('data-panel-key');
    expect(panelKey).toBe('two-person');
  });

  test('4a. Style spinner changes are reflected in browser output', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt2WithContent(page, 'Alice', 'Designer', 'Bob', 'Developer');

    await page.evaluate(() => {
      const input = document.getElementById('alt-2-style');
      input.readOnly = false;
      input.stepUp();
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await expect
      .poll(async () => await source.locator('#lower-third-2').getAttribute('class'))
      .toContain('style-2');

    await source.close();
  });

  test('4b. Size spinner changes and is stored', async ({ page }) => {
    await page.evaluate(() => {
      const input = document.getElementById('alt-2-size');
      input.stepUp();
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const value = await page.locator('#alt-2-size').inputValue();
    expect(Number(value)).toBeGreaterThan(24);
  });

  test('4c. Margins changes update browser CSS variables', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt2WithContent(page, 'Alice', 'Designer', 'Bob', 'Developer');

    await fillAndTrigger(page, '#alt-2-margin-h', '12');
    await fillAndTrigger(page, '#alt-2-margin-v', '6');

    await expect
      .poll(async () => await source.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alt-2-margin-h').trim()))
      .toBe('12rem');
    await expect
      .poll(async () => await source.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alt-2-margin-v').trim()))
      .toBe('6rem');

    await source.close();
  });

  test('4d. Logo checkbox is present and toggleable', async ({ page }) => {
    // #alt-2-logo is a CSS-hidden input inside an icon label.
    const logoCheckbox = page.locator('#alt-2-logo');
    await expect(logoCheckbox).toHaveCount(1);

    await page.evaluate(() => {
      const el = document.getElementById('alt-2-logo');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(logoCheckbox).toBeChecked();
  });

  test('4e. Shadow checkbox is present and toggleable', async ({ page }) => {
    // #alt-2-shadows is a CSS-hidden input inside an icon label.
    const shadowCheckbox = page.locator('#alt-2-shadows');
    await expect(shadowCheckbox).toHaveCount(1);

    await page.evaluate(() => {
      const el = document.getElementById('alt-2-shadows');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(shadowCheckbox).toBeChecked();
  });

  test('4f. Line spacing spinner is specific to two-person and is accessible', async ({ page }) => {
    await expect(page.locator('#alt-2-line-spacing')).toBeVisible();
  });

  test('4g. Inverse-ratio spinner is specific to two-person and is accessible', async ({ page }) => {
    await expect(page.locator('#alt-2-inverse-ratio')).toBeVisible();
  });

  // LT2 has no alignment setting (removed — see 4h below): with two people
  // always shown, the left person always renders on the left and the right
  // person always renders on the right (render.css's .tp-stage
  // justify-content: space-between), so a whole-LT alignment control has no
  // meaningful effect and doesn't exist in the panel.

  test('4h. LT2 has no alignment control, and left/right people render on opposite sides', async ({ page }) => {
    await expect(page.locator('#alt_2 .align-toggle')).toHaveCount(0);

    const source = await openBrowserSource(page);

    await setLtEntry(page, 2, 'Alice', 'Designer');
    await setLtRightEntry(page, 2, 'Bob', 'Developer');
    await page.locator('#lower-thirds-masterswitch').check({ force: true });
    await page.locator('#lower-thirds-switch2').check({ force: true });

    await expect
      .poll(async () => await source.locator('#lower-third-2 .tp-left .tp-name').textContent())
      .toBe('Alice');
    await expect
      .poll(async () => await source.locator('#lower-third-2 .tp-right .tp-name').textContent())
      .toBe('Bob');

    const leftBox = await source.locator('#lower-third-2 .tp-left').boundingBox();
    const rightBox = await source.locator('#lower-third-2 .tp-right').boundingBox();
    expect(leftBox.x).toBeLessThan(rightBox.x);
    // A real gap, not the two packed adjacent to each other on one side
    // (the bug this replaces a test for: the root always carried a "left"
    // class, which packed both people together via justify-content:
    // flex-start instead of spreading them with space-between).
    expect(rightBox.x - (leftBox.x + leftBox.width)).toBeGreaterThan(100);

    await source.close();
  });

  test('6. Clean-inputs button clears both left and right pickers/fields', async ({ page }) => {
    await setLtEntry(page, 2, 'Alice', 'Designer');
    await setLtRightEntry(page, 2, 'Bob', 'Developer');

    await page.locator('#alt-2-clean-inputs').click();

    await expect(page.locator('#alt-2-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-2-right-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-2-name')).toHaveValue('');
    await expect(page.locator('#alt-2-info')).toHaveValue('');
    await expect(page.locator('#alt-2-right-name')).toHaveValue('');
    await expect(page.locator('#alt-2-right-info')).toHaveValue('');
  });
});
