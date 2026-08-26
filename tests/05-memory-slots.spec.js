/**
 * Memory Slots — generic per-component contract (CONTENT-LIBRARY-PLAN.md
 * phase 7).
 *
 * Every LT component defines its own memory-slot *reference shape*
 * (single-person: one entryId per slot; two-person: a left+right entryId
 * pair per slot — CONTENT-LIBRARY-PLAN.md §4), but the slot *behavior* is
 * identical across components:
 *
 *   • Quick click on an EMPTY slot when an entry is selected → SAVES.
 *   • Quick click on a FILLED slot → LOADS it (selecting its entry(ies),
 *     which renders immediately — no separate apply step).
 *   • Hold mousedown ≥ 600 ms on any slot → DELETES it.
 *   • A slot matching the currently-selected entry(ies) is highlighted
 *     ("active-slot"); a slot with any content has the "stored" class.
 *   • Deleting/clearing the currently-active slot also clears the LT.
 *   • Clean-inputs clears the picker(s) and any active-slot highlighting.
 *
 * Rather than duplicate every assertion once per component (as the
 * pre-library-rework version of this file did, and as an LT1-only /
 * LT2-only pair of describe blocks would still do), this file expresses
 * the contract once and runs it against a small per-component config —
 * the same generic-contract-test pattern the plan called for. Behavior
 * that is genuinely *not* shared (single vs. paired entry references, the
 * "edit in place" binding rules, cross-side independence) stays in
 * tests/19 (LT1) and tests/20 (LT2), which this file does not duplicate.
 */

const { test, expect } = require('@playwright/test');
const {
  BROWSER_SOURCE,
  openControlPanel,
  expandPanel,
  setLtEntry,
  setLtRightEntry,
  saveMemorySlot,
  loadMemorySlot,
  holdDeleteMemorySlot,
  getStoredValue,
} = require('./helpers');

/**
 * Per-component config describing how to drive and inspect its memory
 * slots generically. `entryIdLocators(n)` returns the slot-element
 * locator(s) whose text content holds the stored reference for slot n —
 * one for single-person, two for two-person (left + right).
 */
const COMPONENTS = [
  {
    label: 'LT1 (single-person)',
    num: 1,
    picker: '#alt-1-entry-picker',
    nameField: '#alt-1-name',
    infoField: '#alt-1-info',
    slotSelector: '#alt-1-memory-slots li',
    slotId: (n) => `alt-1-slot-${n}`,
    entryIdLocators: (page, n) => [page.locator(`#alt-1-entry-id-${n}`)],
    storedKeys: (n) => [`alt-1-entry-id-${n}`],
    async setEntry(page, name, info) {
      return { primaryId: await setLtEntry(page, 1, name, info) };
    },
  },
  {
    label: 'LT2 (two-person)',
    num: 2,
    picker: '#alt-2-entry-picker',
    nameField: '#alt-2-name',
    infoField: '#alt-2-info',
    slotSelector: '#alt-2-memory-slots li',
    slotId: (n) => `alt-2-slot-${n}`,
    entryIdLocators: (page, n) => [
      page.locator(`#alt-2-left-entry-id-${n}`),
      page.locator(`#alt-2-right-entry-id-${n}`),
    ],
    storedKeys: (n) => [`alt-2-left-entry-id-${n}`, `alt-2-right-entry-id-${n}`],
    async setEntry(page, name, info) {
      const primaryId = await setLtEntry(page, 2, name, info);
      const rightId = await setLtRightEntry(page, 2, name + ' (R)', info + ' (R)');
      return { primaryId, rightId };
    },
  },
];

for (const c of COMPONENTS) {
  test.describe(`Memory Slots – ${c.label}`, () => {
    test.beforeEach(async ({ page }) => {
      await openControlPanel(page);
      await expandPanel(page, c.num);
    });

    test('has 10 memory slot elements, numbered 1-10', async ({ page }) => {
      const slots = page.locator(c.slotSelector);
      await expect(slots).toHaveCount(10);

      const numbers = await page.$$eval(`${c.slotSelector} .slot-number`, (els) =>
        els.map((el) => el.textContent)
      );
      expect(numbers).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    });

    test('saving a slot writes the selected entry reference(s) into the slot element and localStorage', async ({ page }) => {
      const { primaryId, rightId } = await c.setEntry(page, 'Alice', 'Engineer');
      await saveMemorySlot(page, c.slotId(1));

      const [primaryLoc, rightLoc] = c.entryIdLocators(page, 1);
      await expect(primaryLoc).toHaveText(primaryId);
      if (rightLoc) await expect(rightLoc).toHaveText(rightId);

      const [primaryKey, rightKey] = c.storedKeys(1);
      expect(await getStoredValue(page, primaryKey)).toBe(primaryId);
      if (rightKey) expect(await getStoredValue(page, rightKey)).toBe(rightId);
    });

    test('loading a saved slot re-selects its entry(ies), restoring the display fields', async ({ page }) => {
      await c.setEntry(page, 'Dave', 'Director');
      await saveMemorySlot(page, c.slotId(1));

      // Slot 1 is now "bound" (edit-in-place, see tests/19 & 20) — rebind
      // to a scratch slot with the still-selected entry before picking
      // something else, so slot 1 is left untouched by the next selection.
      await saveMemorySlot(page, c.slotId(10));
      await c.setEntry(page, 'Erin', 'Editor');

      await loadMemorySlot(page, c.slotId(1));

      await expect(page.locator(c.nameField)).toHaveValue('Dave');
      await expect(page.locator(c.infoField)).toHaveValue('Director');
    });

    test('hold-to-delete clears the slot content and its localStorage entry', async ({ page }) => {
      const { primaryId } = await c.setEntry(page, 'Eve', 'Architect');
      await saveMemorySlot(page, c.slotId(4));

      const [primaryLoc] = c.entryIdLocators(page, 4);
      await expect(primaryLoc).toHaveText(primaryId);

      await holdDeleteMemorySlot(page, c.slotId(4));

      await expect(primaryLoc).toHaveText('');
      for (const key of c.storedKeys(4)) {
        expect((await getStoredValue(page, key)) ?? '').toBe('');
      }
    });

    test('hold-to-delete the currently active slot also clears the LT itself', async ({ page }) => {
      await c.setEntry(page, 'Eve', 'Architect');
      await saveMemorySlot(page, c.slotId(4));
      await expect(page.locator(`#${c.slotId(4)}`)).toHaveClass(/active-slot/);

      await holdDeleteMemorySlot(page, c.slotId(4));

      await expect(page.locator(c.picker)).toHaveValue('');
      await expect(page.locator(c.nameField)).toHaveValue('');
    });

    test('active-slot class is added when the picker(s) match a saved slot', async ({ page }) => {
      await c.setEntry(page, 'Frank', 'Producer');
      await saveMemorySlot(page, c.slotId(5));

      await expect(page.locator(`#${c.slotId(5)}`)).toHaveClass(/active-slot/);
    });

    test('active-slot class is removed after clean-inputs', async ({ page }) => {
      await c.setEntry(page, 'Grace', 'Writer');
      await saveMemorySlot(page, c.slotId(6));
      await expect(page.locator(`#${c.slotId(6)}`)).toHaveClass(/active-slot/);

      await page.locator(`#alt-${c.num}-clean-inputs`).click();

      await expect(page.locator(c.picker)).toHaveValue('');
      await expect(page.locator(c.nameField)).toHaveValue('');
      await expect(page.locator(c.infoField)).toHaveValue('');
      await expect(page.locator(`#${c.slotId(6)}`)).not.toHaveClass(/active-slot/);
    });

    test('saved slot gets the "stored" class; an untouched slot does not', async ({ page }) => {
      await c.setEntry(page, 'Henry', 'Editor');
      await saveMemorySlot(page, c.slotId(7));

      await expect(page.locator(`#${c.slotId(7)}`)).toHaveClass(/stored/);
      await expect(page.locator(`#${c.slotId(8)}`)).not.toHaveClass(/stored/);
    });

    test('active-slot highlighting for this LT is independent of the other LT', async ({ page }) => {
      const otherNum = c.num === 1 ? 2 : 1;
      await expandPanel(page, otherNum);

      await c.setEntry(page, 'Marco', 'Pilot');
      await saveMemorySlot(page, c.slotId(2));

      await expect(page.locator(`#${c.slotId(2)}`)).toHaveClass(/active-slot/);
      await expect(page.locator(`#alt-${otherNum}-slot-2`)).not.toHaveClass(/active-slot/);
    });
  });
}

// ─── LT1-only: live browser-source update on slot load ─────────────────────
// Not part of the generic contract above (it exercises the cross-page
// BroadcastChannel/localStorage sync path, not slot mechanics), but doesn't
// belong in tests/12-live-update.spec.js either since it's specifically
// about loading *from a memory slot*, not a direct control change.

test.describe('Memory Slots – live browser-source update', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandPanel(page, 1);
  });

  test('loading a saved LT1 slot immediately updates the browser output', async ({ page }) => {
    const source = await page.context().newPage();
    await source.goto(`http://127.0.0.1:8937${BROWSER_SOURCE}`);
    await source.waitForLoadState('networkidle', { timeout: 20000 });

    await page.locator('#lower-thirds-masterswitch').check({ force: true });
    await page.locator('#lower-thirds-switch1').check({ force: true });
    await setLtEntry(page, 1, 'Alice', 'Engineer');

    await saveMemorySlot(page, 'alt-1-slot-1');

    // Rebind to a scratch slot before picking something else (see the
    // shared "edit in place" note above).
    await saveMemorySlot(page, 'alt-1-slot-10');
    await setLtEntry(page, 1, 'Bob', 'Designer');

    await loadMemorySlot(page, 'alt-1-slot-1');

    await expect
      .poll(async () => await source.locator('#lower-third-1 .sp-name').textContent())
      .toBe('Alice');

    await source.close();
  });
});
