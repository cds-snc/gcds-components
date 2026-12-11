import { expect, type Page } from '@playwright/test';
import { test } from '../../../../tests/base.visual';

/**
 * Visual regression tests
 *
 * Baselines live in __screenshots__/gcds-dialog.visual.ts/.
 * To update baselines after an intentional visual change, trigger the
 * "Update visual snapshots" workflow in GitHub Actions on your branch.
 *
 * A modal dialog renders in the browser's top layer over the whole viewport,
 * so each test opens one dialog and screenshots the dialog box itself.
 */

const nativeDialog = (page: Page, id: string) =>
  page.locator(`#${id}`).locator('dialog.gcds-dialog');

const showDialog = async (page: Page, id: string) => {
  await page.evaluate(dialogId => {
    (document.getElementById(dialogId) as HTMLGcdsDialogElement).open = true;
  }, id);
  await expect(nativeDialog(page, id)).toBeVisible();
};

// Open a dialog without focus ring, so screenshots are consistent
const openDialog = async (page: Page, id: string) => {
  await showDialog(page, id);
  await page.evaluate(() => {
    let active = document.activeElement as HTMLElement | null;
    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement as HTMLElement;
    }
    active?.blur();
  });
};

test.describe('gcds-dialog', () => {
  ['sm', 'md', 'lg', 'no-footer', 'long-title', 'scrollable', 'french'].forEach(
    id => {
      test(id, async ({ page }) => {
        await openDialog(page, id);
        await expect(nativeDialog(page, id)).toHaveScreenshot(`${id}.png`);
      });
    },
  );

  test('close button hover', async ({ page }) => {
    await openDialog(page, 'sm');
    await page.locator('#sm .dialog__close').hover();
    await expect(nativeDialog(page, 'sm')).toHaveScreenshot('close-hover.png');
  });

  test('close button focus', async ({ page }) => {
    await page.keyboard.press('Shift');
    await showDialog(page, 'sm');
    await expect(page.locator('#sm .dialog__close')).toBeFocused();
    await expect(nativeDialog(page, 'sm')).toHaveScreenshot('close-focus.png');
  });

  test('scrollable body focus', async ({ page }) => {
    await page.keyboard.press('Shift');
    await showDialog(page, 'scrollable');
    await expect(page.locator('#scrollable .dialog__close')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#scrollable .dialog__body')).toBeFocused();
    await expect(nativeDialog(page, 'scrollable')).toHaveScreenshot(
      'scrollable-body-focus.png',
    );
  });

  test.describe('mobile', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
    });

    ['sm', 'no-footer', 'scrollable'].forEach(id => {
      test(id, async ({ page }) => {
        await openDialog(page, id);
        await expect(nativeDialog(page, id)).toHaveScreenshot(
          `mobile-${id}.png`,
        );
      });
    });
  });

  test.describe('tablet', () => {
    test('sm', async ({ page }) => {
      await page.setViewportSize({ width: 600, height: 800 });
      await openDialog(page, 'sm');
      await expect(nativeDialog(page, 'sm')).toHaveScreenshot('tablet-sm.png');
    });
  });
});
