import { expect } from '@playwright/test';
import { test } from '../../../../tests/base.visual';

/**
 * Visual regression tests
 *
 * Baselines live in __screenshots__/gcds-pagination.visual.ts/.
 * To update baselines after an intentional visual change, trigger the
 * "Update visual snapshots" workflow in GitHub Actions on your branch.
 */

const tests = [
  'default',
  'simple',
  'default-french',
  'simple-french'
];

/*
 * Since the pagination has unique styling depending on screen size
 * test the pagination on desktop and mobile sizing.
 */
test.describe('gcds-pagination - desktop', () => {
  test.use({ viewport: { width: 1280, height: 1080 } });
  tests.map(name => {
    test(`${name}`, async ({ page }) => {
      await expect(
        page.locator(`[data-variant="${name}"] .preview-component`),
      ).toHaveScreenshot(`desktop-${name}.png`);
    });
  });
});
test.describe('gcds-pagination - mobile', () => {
  test.use({ viewport: { width: 480, height: 640 } });
  tests.map(name => {
    test(`${name}`, async ({ page }) => {
      await expect(
        page.locator(`[data-variant="${name}"] .preview-component`),
      ).toHaveScreenshot(`mobile-${name}.png`);
    });
  });
});
