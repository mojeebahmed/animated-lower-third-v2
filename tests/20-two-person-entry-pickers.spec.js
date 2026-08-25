/**
 * Content Library — Phase 4 (CONTENT-LIBRARY-PLAN.md)
 *
 * Two-person (LT2) slot picker rework: each side gets its own independent
 * entry picker (#alt-2-entry-picker for left, #alt-2-right-entry-picker for
 * right). Memory slots store one entryId per side
 * (.stored-left-entry-id / .stored-right-entry-id). The same "edit in
 * place" binding rules from single-person (tests/19) apply, but a slot is
 * "active" only when BOTH sides match, and clearing/editing either side
 * writes into that side of the bound slot independently — the slot only
 * fully unbinds once *both* sides are empty.
 *
 * tests/04/05/07 already cover the individual behaviors this touches
 * (updated in place for the new model); this file covers the
 * cross-cutting/paired-specific rules.
 */

const { test, expect } = require('@playwright/test');
const { openControlPanel, expandPanel, setLtEntry, setLtRightEntry, saveMemorySlot, loadMemorySlot, holdDeleteMemorySlot } = require('./helpers');

test.describe('Two-person entry pickers', () => {
  test.beforeEach(async ({ page }) => {
    await openControlPanel(page);
    await expandPanel(page, 2);
  });

  test('1. Both pickers start on the blank "— Select —" option', async ({ page }) => {
    await expect(page.locator('#alt-2-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-2-right-entry-picker')).toHaveValue('');
  });

  test('2. Each side loads independently (no separate apply step)', async ({ page }) => {
    await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');

    await expect(page.locator('#alt-2-name')).toHaveValue('Jane Doe');
    await expect(page.locator('#alt-2-info')).toHaveValue('Creative Director');
    await expect(page.locator('#alt-2-right-name')).toHaveValue('John Smith');
    await expect(page.locator('#alt-2-right-info')).toHaveValue('Lead Engineer');
  });

  test('3. Each side has its own independent clear button', async ({ page }) => {
    await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');

    await page.click('#alt-2-entry-clear');

    await expect(page.locator('#alt-2-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-2-name')).toHaveValue('');
    // Right side must be unaffected by clearing the left side.
    await expect(page.locator('#alt-2-right-name')).toHaveValue('John Smith');
  });

  test('4. Editing an entry that is selected on both sides updates both live', async ({ page }) => {
    const entryId = await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    await page.selectOption('#alt-2-right-entry-picker', entryId);

    await page.click('#library-panel > .accordion');
    await page.click('.library-entry-edit');
    await page.fill('#library-info-input', 'Chief Creative Officer');
    await page.click('#library-save-btn');

    await expect(page.locator('#alt-2-info')).toHaveValue('Chief Creative Officer');
    await expect(page.locator('#alt-2-right-info')).toHaveValue('Chief Creative Officer');
  });

  // ── Memory slot pairing + edit-in-place ────────────────────────────────

  test('5. Saving a slot captures both sides; loading restores both', async ({ page }) => {
    const janeId = await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    const johnId = await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');
    await saveMemorySlot(page, 'alt-2-slot-1');

    await expect(page.locator('#alt-2-left-entry-id-1')).toHaveText(janeId);
    await expect(page.locator('#alt-2-right-entry-id-1')).toHaveText(johnId);

    // Rebind away with the still-selected pair before picking something else.
    await saveMemorySlot(page, 'alt-2-slot-10');
    await setLtEntry(page, 2, 'Someone Else', 'Other');

    await loadMemorySlot(page, 'alt-2-slot-1');
    await expect(page.locator('#alt-2-entry-picker')).toHaveValue(janeId);
    await expect(page.locator('#alt-2-right-entry-picker')).toHaveValue(johnId);
  });

  test('6. A slot is "active" only when both sides match', async ({ page }) => {
    const janeId = await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    const johnId = await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');
    await saveMemorySlot(page, 'alt-2-slot-1');
    await expect(page.locator('#alt-2-slot-1')).toHaveClass(/active-slot/);

    // Rebind away (same still-selected pair, into a scratch slot) before
    // changing the right side — otherwise, since slot 1 is still bound,
    // the change would edit slot 1 in place and it would stay matching
    // (that's tests/19 and tests 5/7/8 here). This is what actually
    // produces a genuine mismatch to check against.
    await saveMemorySlot(page, 'alt-2-slot-10');
    await setLtRightEntry(page, 2, 'Carol', 'Manager');
    await expect(page.locator('#alt-2-slot-1')).not.toHaveClass(/active-slot/);
  });

  test('7. Clearing one side while bound empties only that side of the slot; the slot stays bound', async ({ page }) => {
    await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    const johnId = await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');
    await saveMemorySlot(page, 'alt-2-slot-1');

    await page.click('#alt-2-entry-clear');

    await expect(page.locator('#alt-2-left-entry-id-1')).toHaveText('');
    await expect(page.locator('#alt-2-right-entry-id-1')).toHaveText(johnId);
    // Still bound (right side still populated) — picking a new left entry
    // should still edit this same slot.
    const carolId = await setLtEntry(page, 2, 'Carol', 'Manager');
    await expect(page.locator('#alt-2-left-entry-id-1')).toHaveText(carolId);
  });

  test('8. Clearing both sides fully unbinds the slot', async ({ page }) => {
    await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');
    await saveMemorySlot(page, 'alt-2-slot-1');

    await page.click('#alt-2-entry-clear');
    await page.click('#alt-2-right-entry-clear');

    await expect(page.locator('#alt-2-left-entry-id-1')).toHaveText('');
    await expect(page.locator('#alt-2-right-entry-id-1')).toHaveText('');

    // A later, unrelated selection must not resurrect the cleared slot.
    await setLtEntry(page, 2, 'Someone Else', 'Other');
    await expect(page.locator('#alt-2-left-entry-id-1')).toHaveText('');
  });

  test('9. Hold-deleting the currently bound slot clears and unbinds both sides', async ({ page }) => {
    await setLtEntry(page, 2, 'Jane Doe', 'Creative Director');
    await setLtRightEntry(page, 2, 'John Smith', 'Lead Engineer');
    await saveMemorySlot(page, 'alt-2-slot-1');

    await holdDeleteMemorySlot(page, 'alt-2-slot-1');

    await expect(page.locator('#alt-2-entry-picker')).toHaveValue('');
    await expect(page.locator('#alt-2-right-entry-picker')).toHaveValue('');
  });
});
