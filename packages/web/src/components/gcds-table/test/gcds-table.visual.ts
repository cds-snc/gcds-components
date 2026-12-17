import { expect } from '@playwright/test';
import { test } from '../../../../tests/base.visual';

/**
 * Visual regression tests
 *
 * Baselines live in __screenshots__/gcds-table.visual.ts/.
 * To update baselines after an intentional visual change, trigger the
 * "Update visual snapshots" workflow in GitHub Actions on your branch.
 */
test.describe('gcds-table', () => {
  test('default', async ({ page }) => {
    // Screenshot just the component, not the surrounding preview chrome
    await expect(
      page.locator('[data-variant="default"] .preview-component'),
    ).toHaveScreenshot('default.png');
  });

  test('filter', async ({ page }) => {
    await expect(
      page.locator('[data-variant="filter"] .preview-component'),
    ).toHaveScreenshot('filter.png');
  });

  test('pagination', async ({ page }) => {
    await expect(
      page.locator('[data-variant="pagination"] .preview-component'),
    ).toHaveScreenshot('pagination.png');
  });

  test('sort', async ({ page }) => {
    await expect(
      page.locator('[data-variant="sort"] .preview-component'),
    ).toHaveScreenshot('sort.png');
  });

  test('filter-sort', async ({ page }) => {
    await expect(
      page.locator('[data-variant="filter-sort"] .preview-component'),
    ).toHaveScreenshot('filter-sort.png');
  });

  test('striped', async ({ page }) => {
    await expect(
      page.locator('[data-variant="striped"] .preview-component'),
    ).toHaveScreenshot('striped.png');
  });
});
