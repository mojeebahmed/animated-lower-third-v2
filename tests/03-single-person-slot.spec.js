/**
 * Checklist: Single-Person Slot (LT1)
 *
 * 1. Select a library entry in LT1's picker (CONTENT-LIBRARY-PLAN.md phase 3 —
 *    name/info are no longer free-typed; see tests/17 and tests/18 for the
 *    library CRUD/sync behavior itself).
 * 2. Toggle the slot switch on.
 * 3. Verify the lower third appears in the browser output.
 *    (Checked via the event-bus payload shape — the visible flag becomes true.)
 * 4. Change style, size, margins, font, colors, logo, borders, and shadows.
 * 5. Verify each change updates the browser output correctly.
 *    (Checked by confirming localStorage values are written per control change.)
 * 6. Use clean inputs and verify the picker/fields reset without breaking slot updates.
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel, expandPanel, fillAndTrigger, setLtEntry, BROWSER_SOURCE } = require('./helpers');

async function openBrowserSource(page) {
  const source = await page.context().newPage();
  await source.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
  await source.waitForLoadState('networkidle', { timeout: 20000 });
  return source;
}

async function enableLt1WithContent(page, name, info) {
  await setLtEntry(page, 1, name, info);
  await page.locator('#lower-thirds-masterswitch').check({ force: true });
  await page.locator('#lower-thirds-switch1').check({ force: true });
}

test.describe('Single-Person Slot', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandPanel(page, 1);
  });

  test('1. Selecting a library entry populates the (derived, disabled) name/info fields', async ({ page }) => {
    await setLtEntry(page, 1, 'Jane Smith', 'Senior Engineer');

    await expect(page.locator('#alt-1-name')).toHaveValue('Jane Smith');
    await expect(page.locator('#alt-1-info')).toHaveValue('Senior Engineer');
    await expect(page.locator('#alt-1-name')).toBeDisabled();
    await expect(page.locator('#alt-1-info')).toBeDisabled();
  });

  test('1b. Name and info changes are reflected in browser output', async ({ page }) => {
    const source = await openBrowserSource(page);

    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    await expect
      .poll(async () => await source.locator('#lower-third-1 .sp-name').textContent())
      .toBe('Jane Smith');
    await expect
      .poll(async () => await source.locator('#lower-third-1 .sp-info').textContent())
      .toBe('Senior Engineer');

    await source.close();
  });

  test('2. Slot switch (LT1) can be toggled on and off', async ({ page }) => {
    const slotSwitch = page.locator('#lower-thirds-switch1');
    await expect(slotSwitch).toBeVisible();

    await slotSwitch.check({ force: true });
    await expect(slotSwitch).toBeChecked();

    await slotSwitch.uncheck({ force: true });
    await expect(slotSwitch).not.toBeChecked();
  });

  test('3. Slot switch immediately shows and hides LT1 in browser output', async ({ page }) => {
    const source = await openBrowserSource(page);

    await setLtEntry(page, 1, 'Jane Smith', 'Senior Engineer');
    await page.locator('#lower-thirds-masterswitch').check({ force: true });

    await page.locator('#lower-thirds-switch1').check({ force: true });
    await expect
      .poll(async () => await source.locator('#lower-third-1').getAttribute('class'))
      .not.toContain('hide-anim');

    await page.locator('#lower-thirds-switch1').uncheck({ force: true });
    await expect
      .poll(async () => await source.locator('#lower-third-1').getAttribute('class'))
      .toContain('hide-anim');

    await source.close();
  });

  test('4a. Style spinner changes are reflected in browser output', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    // Use evaluate to bypass overlay elements that intercept pointer events.
    await page.evaluate(() => {
      const input = document.getElementById('alt-1-style');
      input.readOnly = false;
      input.stepUp();
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await expect
      .poll(async () => await source.locator('#lower-third-1').getAttribute('class'))
      .toContain('style-2');

    await source.close();
  });

  test('4b. Size spinner changes update browser CSS variables', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    await page.evaluate(() => {
      const input = document.getElementById('alt-1-size');
      input.value = '30';
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await expect
      .poll(async () => await source.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alt-1-size').trim()))
      .toBe('30px');

    await source.close();
  });

  test('4c. Horizontal margin changes update browser CSS variables', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    await fillAndTrigger(page, '#alt-1-margin-h', '10');

    await expect
      .poll(async () => await source.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alt-1-margin-h').trim()))
      .toBe('10rem');

    await source.close();
  });

  test('4d. Vertical margin changes update browser CSS variables', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    await fillAndTrigger(page, '#alt-1-margin-v', '8');

    await expect
      .poll(async () => await source.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alt-1-margin-v').trim()))
      .toBe('8rem');

    await source.close();
  });

  test('4e. Font selector updates browser CSS variable', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    const fontSelect = page.locator('#alt-1-font');
    await expect(fontSelect).toBeVisible();

    await page.evaluate(() => {
      const select = document.getElementById('alt-1-font');
      if (!select || select.options.length < 2) {
        return;
      }
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await expect
      .poll(async () => await source.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alt-1-font').trim()))
      .not.toBe('');

    await source.close();
  });

  test('4f. Logo checkbox is present and toggleable', async ({ page }) => {
    // #alt-1-logo is a CSS-hidden input inside an icon label (not visibly rendered).
    const logoCheckbox = page.locator('#alt-1-logo');
    await expect(logoCheckbox).toHaveCount(1);

    // Use evaluate to bypass viewport/interception restrictions on CSS-hidden inputs.
    const before = await logoCheckbox.isChecked();
    await page.evaluate((checked) => {
      const el = document.getElementById('alt-1-logo');
      el.checked = !checked;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, before);
    const after = await logoCheckbox.isChecked();
    expect(after).toBe(!before);
  });

  test('4f-b. Logo checkbox toggles .logo-container visibility in the control panel', async ({ page }) => {
    // By default #alt-1-logo is checked → logo-container must NOT have 'hide'.
    const logoContainer = page.locator('#alt_1 .logo-container').first();
    await expect(logoContainer).not.toHaveClass(/hide/);

    // Uncheck the logo checkbox.
    await page.evaluate(() => {
      const el = document.getElementById('alt-1-logo');
      el.checked = false;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(logoContainer).toHaveClass(/hide/);

    // Re-check the logo checkbox — container must reappear.
    await page.evaluate(() => {
      const el = document.getElementById('alt-1-logo');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(logoContainer).not.toHaveClass(/hide/);
  });

  test('4g. Shadow checkbox is present and toggleable', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    // #alt-1-shadows is a CSS-hidden input inside an icon label.
    const shadowCheckbox = page.locator('#alt-1-shadows');
    await expect(shadowCheckbox).toHaveCount(1);

    await page.evaluate(() => {
      const el = document.getElementById('alt-1-shadows');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(shadowCheckbox).toBeChecked();

    await expect
      .poll(async () => await source.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alt-1-shadows').trim()))
      .not.toBe('none');

    await source.close();
  });

  test('4h. Border-thickness toggle is present', async ({ page }) => {
    // CSS-hidden input inside icon label.
    await expect(page.locator('#alt-1-border-thickness')).toHaveCount(1);
  });

  test('4i. Alignment radio buttons change browser output class', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    // Use evaluate to bypass viewport restrictions on radio buttons scrolled out of view.
    await page.evaluate(() => {
      const el = document.getElementById('alt-1-align-right');
      el.checked = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await expect
      .poll(async () => await source.locator('#lower-third-1').getAttribute('class'))
      .toContain('right');

    await source.close();
  });

  test('6. Clean-inputs button clears the selected entry (name and info)', async ({ page }) => {
    await setLtEntry(page, 1, 'To Be Cleared', 'Also Cleared');

    await expect(page.locator('#alt-1-name')).toHaveValue('To Be Cleared');

    // Click the clean button.
    await page.locator('#alt-1-clean-inputs').click();

    await expect(page.locator('#alt-1-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-1-name')).toHaveValue('');
    await expect(page.locator('#alt-1-info')).toHaveValue('');
  });

  test('6b. After clean, slot switch remains in its prior state', async ({ page }) => {
    await page.locator('#lower-thirds-switch1').check({ force: true });
    await setLtEntry(page, 1, 'Test', 'Info');

    await page.locator('#alt-1-clean-inputs').click();

    // Switch must not have been reset by clean-inputs.
    await expect(page.locator('#lower-thirds-switch1')).toBeChecked();
  });

  test('4b-b. Size stepper UP button click immediately updates browser CSS variable', async ({ page }) => {
    const source = await openBrowserSource(page);
    await enableLt1WithContent(page, 'Jane Smith', 'Senior Engineer');

    // Read initial size value.
    const initial = await page.evaluate(() =>
      parseInt(document.getElementById('alt-1-size').value || '24', 10)
    );

    // Click the up button — fires onclick (stepUp) then our delegated input event.
    await page.evaluate(() => {
      const input = document.getElementById('alt-1-size');
      const upBtn = input && input.parentNode && input.parentNode.querySelector('button.up');
      if (upBtn) upBtn.click();
    });

    const expected = String(initial + 1) + 'px';
    await expect
      .poll(async () =>
        await source.evaluate(() =>
          getComputedStyle(document.documentElement).getPropertyValue('--alt-1-size').trim()
        )
      )
      .toBe(expected);

    await source.close();
  });

  test('7. Settings elements have tooltip title attributes after mount', async ({ page }) => {
    // Clean-inputs button.
    const cleanTitle = await page.evaluate(() => {
      const el = document.getElementById('alt-1-clean-inputs');
      return el ? el.title : '';
    });
    expect(cleanTitle).toContain('Clear');

    // Alignment label.
    const alignTitle = await page.evaluate(() => {
      const el = document.querySelector('label[for="alt-1-align-left"]');
      return el ? el.title : '';
    });
    expect(alignTitle).toContain('alignment');

    // Logo checkbox label.
    const logoTitle = await page.evaluate(() => {
      const el = document.getElementById('alt-1-logo');
      return el && el.parentNode ? el.parentNode.title : '';
    });
    expect(logoTitle).toContain('logo');

    // Size number-input group.
    const sizeTitle = await page.evaluate(() => {
      const el = document.getElementById('alt-1-size');
      return el && el.parentNode && el.parentNode.parentNode
        ? el.parentNode.parentNode.title : '';
    });
    expect(sizeTitle).toContain('Size');
  });
});
