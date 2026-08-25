/**
 * Shared helpers used across all Playwright spec files.
 */

/** Control-panel URL with preview iframe suppressed. */
const CONTROL_PANEL = '/lower%20thirds/control-panel-modular.html?noPreview=1';

/** Bare browser-source URL (add query params as needed). */
const BROWSER_SOURCE = '/lower%20thirds/browser-source-modular.html';

/**
 * Wait for both slot containers to signal that their controllers have mounted.
 * This is the reliable "page is fully ready" gate.
 */
async function waitForPanels(page) {
  await page.waitForSelector('#alt_1[data-controller-mounted="true"]', { timeout: 20000 });
  await page.waitForSelector('#alt_2[data-controller-mounted="true"]', { timeout: 20000 });
}

/**
 * Navigate to the control panel and wait for panels to be fully mounted.
 * Clears localStorage first so each test starts from a clean state.
 */
async function openControlPanel(page) {
  // Navigate first so we have a context to clear storage in.
  await page.goto(CONTROL_PANEL);
  await page.evaluate(() => localStorage.clear());
  // Reload so the freshly-cleared storage is picked up on init.
  await page.reload();
  await waitForPanels(page);
}

/**
 * Expand the main content accordion for a given slot container (LT1 or LT2).
 * The first .accordion inside the container is the main panel toggle.
 *
 * @param {import('@playwright/test').Page} page
 * @param {1|2} slotNum
 */
async function expandPanel(page, slotNum) {
  const hidable = page.locator(`#alt_${slotNum} .hidable`).first();
  const isOpen = await hidable.evaluate(el => !!el.style.maxHeight);
  if (!isOpen) {
    await page.evaluate((num) => {
      const acc = document.querySelector('#alt_' + num + ' .accordion');
      if (acc) acc.click();
    }, slotNum);
    // Give the accordion a moment to animate open
    await page.waitForTimeout(300);
  }
}

/**
 * Expand the global "Show more" section (Appearance / Customs / System tabs).
 */
async function expandGlobalMore(page) {
  const moreSettings = page.locator('#global-more-settings');
  const isOpen = await moreSettings.evaluate(el => !!el.style.maxHeight);
  if (!isOpen) {
    await page.evaluate(() => {
      const btn = document.getElementById('global-more-toggle');
      if (btn) btn.click();
    });
    // Give the accordion a moment to animate open
    await page.waitForTimeout(300);
  }
}

/**
 * Save the current name/info into a memory slot by performing a quick
 * mousedown+mouseup on an empty slot.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} slotId  e.g. 'alt-1-slot-1'
 */
async function saveMemorySlot(page, slotId) {
  await page.locator(`#${slotId}`).dispatchEvent('mousedown');
  await page.locator(`#${slotId}`).dispatchEvent('mouseup');
}

/**
 * Load a memory slot by clicking it (slot must already have content).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} slotId  e.g. 'alt-1-slot-1'
 */
async function loadMemorySlot(page, slotId) {
  await page.locator(`#${slotId}`).dispatchEvent('mousedown');
  await page.locator(`#${slotId}`).dispatchEvent('mouseup');
}

/**
 * Hold-to-delete a memory slot (mousedown held for 700 ms).
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} slotId  e.g. 'alt-1-slot-1'
 */
async function holdDeleteMemorySlot(page, slotId) {
  await page.locator(`#${slotId}`).dispatchEvent('mousedown');
  await page.waitForTimeout(750);
  await page.locator(`#${slotId}`).dispatchEvent('mouseup');
}

/**
 * Fill a text input and dispatch 'input' + 'change' so jQuery listeners fire.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @param {string} value
 */
async function fillAndTrigger(page, selector, value) {
  await page.fill(selector, value);
  await page.locator(selector).dispatchEvent('input');
  await page.locator(selector).dispatchEvent('change');
}

/**
 * Read a stored value from localStorage using the same scoped-key logic the
 * app uses.  For `alt-N-foo-bar` IDs the app writes to the scoped key
 * `slots.slot-N.settings.fooBar`; all other IDs use the raw key.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} controlId  e.g. 'alt-1-name', 'lower-thirds-switch1'
 * @returns {Promise<string|null>}
 */
async function getStoredValue(page, controlId) {
  return page.evaluate(function (id) {
    // Mirror the toScopedSettingsKey logic from control-panel-storage-utils.js
    var match = /^alt-(\d+)-(.+)$/.exec(String(id || ''));
    if (match) {
      var suffix = String(match[2] || '').replace(/-([a-z0-9])/g, function (_, ch) {
        return ch.toUpperCase();
      });
      var scopedKey = 'slots.slot-' + match[1] + '.settings.' + suffix;
      var scoped = localStorage.getItem(scopedKey);
      if (scoped !== null) { return scoped; }
    }
    return localStorage.getItem(id);
  }, controlId);
}

/**
 * Content Library (CONTENT-LIBRARY-PLAN.md phase 3+): single-person's
 * name/info are no longer free-typed — they're derived from whichever
 * library entry is selected in #alt-N-entry-picker. This seeds a library
 * entry directly (fast, avoids UI churn in test setup) and selects it on
 * the given LT, exactly replacing the old
 * `fillAndTrigger(page, '#alt-N-name', ...); fillAndTrigger(page, '#alt-N-info', ...)`
 * pattern from before the library rework.
 *
 * @param {import('@playwright/test').Page} page
 * @param {1|2} slotNum
 * @param {string} name
 * @param {string} info
 * @returns {Promise<string>} the created entry's id
 */
async function setLtEntry(page, slotNum, name, info) {
  const entryId = await page.evaluate(({ name, info }) => {
    const raw = localStorage.getItem('globals.library.entries');
    const entries = raw ? JSON.parse(raw) : [];
    const id = 'lib-test-' + Math.random().toString(36).slice(2, 10);
    const now = Date.now();
    entries.push({ id, type: 'person', name, info, createdAt: now, updatedAt: now });
    localStorage.setItem('globals.library.entries', JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent('library:changed'));
    return id;
  }, { name, info });

  await page.selectOption(`#alt-${slotNum}-entry-picker`, entryId);
  return entryId;
}

/**
 * Same as setLtEntry(), but selects the *right*-side picker — two-person
 * (phase 4) has an independent picker per side.
 *
 * @param {import('@playwright/test').Page} page
 * @param {2} slotNum
 * @param {string} name
 * @param {string} info
 * @returns {Promise<string>} the created entry's id
 */
async function setLtRightEntry(page, slotNum, name, info) {
  const entryId = await page.evaluate(({ name, info }) => {
    const raw = localStorage.getItem('globals.library.entries');
    const entries = raw ? JSON.parse(raw) : [];
    const id = 'lib-test-' + Math.random().toString(36).slice(2, 10);
    const now = Date.now();
    entries.push({ id, type: 'person', name, info, createdAt: now, updatedAt: now });
    localStorage.setItem('globals.library.entries', JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent('library:changed'));
    return id;
  }, { name, info });

  await page.selectOption(`#alt-${slotNum}-right-entry-picker`, entryId);
  return entryId;
}

/** Clear the given LT's selected library entry via its clear button. */
async function clearLtEntry(page, slotNum) {
  await page.click(`#alt-${slotNum}-entry-clear`);
}

module.exports = {
  CONTROL_PANEL,
  BROWSER_SOURCE,
  waitForPanels,
  openControlPanel,
  expandPanel,
  expandGlobalMore,
  saveMemorySlot,
  loadMemorySlot,
  holdDeleteMemorySlot,
  fillAndTrigger,
  getStoredValue,
  setLtEntry,
  setLtRightEntry,
  clearLtEntry,
};
