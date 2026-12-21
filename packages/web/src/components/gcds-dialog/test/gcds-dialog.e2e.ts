import { AxeBuilder } from '@axe-core/playwright';

import { expect, type Page } from '@playwright/test';
import { test } from '../../../../tests/base';

const nativeDialog = (page: Page, id = 'dialog') =>
  page.locator(`#${id}`).locator('dialog.gcds-dialog').first();

const openWithTrigger = async (page: Page, triggerId: string, id: string) => {
  await page.locator(`#${triggerId} button`).click();
  await expect(nativeDialog(page, id)).toBeVisible();
};

const activeId = (page: Page) =>
  page.evaluate(() => document.activeElement?.id ?? '');

const rootOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.style.overflow);

test.describe('gcds-dialog', () => {
  test('renders', async ({ page }) => {
    const element = page.locator('#dialog');
    await element.waitFor({ state: 'attached' });
    await expect(element).toHaveClass('hydrated');
    await expect(nativeDialog(page)).toBeHidden();
  });

  test('opens, moves focus inside and closes with Escape', async ({ page }) => {
    await openWithTrigger(page, 'trigger', 'dialog');
    await expect(page.locator('#dialog')).toHaveAttribute('open', '');

    await expect(
      page.getByRole('dialog', { name: 'Delete this component?' }),
    ).toBeVisible();

    const focusInside = await page.evaluate(() => {
      const host = document.querySelector<HTMLGcdsDialogElement>('#dialog');
      const active = document.activeElement;
      return host.contains(active) || active === host;
    });
    expect(focusInside).toBe(true);

    await page.keyboard.press('Escape');
    await expect(nativeDialog(page)).toBeHidden();
    await expect(page.locator('#dialog')).not.toHaveAttribute('open');
  });

  test('close button closes and restores focus to trigger', async ({
    page,
  }) => {
    await openWithTrigger(page, 'trigger', 'dialog');
    await page.locator('#dialog .dialog__close').click();
    await expect(nativeDialog(page)).toBeHidden();
    expect(await activeId(page)).toBe('trigger');
  });

  test('gcdsCancel can be prevented', async ({ page }) => {
    await page.evaluate(() => {
      document
        .querySelector('#dialog')
        .addEventListener('gcdsCancel', e => e.preventDefault());
    });
    await openWithTrigger(page, 'trigger', 'dialog');
    await page.keyboard.press('Escape');
    await expect(nativeDialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(nativeDialog(page)).toBeVisible();
    await page.locator('#dialog .dialog__close').click();
    await expect(nativeDialog(page)).toBeVisible();
  });

  test('restores the page overflow after closing', async ({ page }) => {
    await page.evaluate(() => {
      document.documentElement.style.overflow = 'hidden';
    });
    await openWithTrigger(page, 'trigger', 'dialog');
    await page.keyboard.press('Escape');
    await expect(nativeDialog(page)).toBeHidden();
    expect(await rootOverflow(page)).toBe('hidden');
  });

  test('data-gcds-close closes and restores focus to trigger', async ({
    page,
  }) => {
    await openWithTrigger(page, 'trigger', 'dialog');
    await page.locator('#cancel button').click();
    await expect(nativeDialog(page)).toBeHidden();
    await expect(page.locator('#dialog')).not.toHaveAttribute('open');
    expect(await activeId(page)).toBe('trigger');
  });

  test('gcdsClose fires after closing with the data-gcds-close value', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.querySelector<HTMLGcdsDialogElement>('#dialog');
      host.dataset.closeDetails = '';
      host.addEventListener('gcdsClose', (e: CustomEvent<string | null>) => {
        const closed = !host.shadowRoot.querySelector('dialog').open;
        host.dataset.closeDetails += `${JSON.stringify(e.detail)}${closed ? '' : '!'};`;
      });
    });
    const details = () =>
      page.evaluate(
        () =>
          document.querySelector<HTMLGcdsDialogElement>('#dialog').dataset
            .closeDetails,
      );

    await openWithTrigger(page, 'trigger', 'dialog');
    await page.locator('#confirm button').click();
    await expect(nativeDialog(page)).toBeHidden();

    await openWithTrigger(page, 'trigger', 'dialog');
    await page.locator('#cancel button').click();
    await expect(nativeDialog(page)).toBeHidden();

    await openWithTrigger(page, 'trigger', 'dialog');
    await page.locator('#dialog .dialog__close').click();
    await expect(nativeDialog(page)).toBeHidden();

    await openWithTrigger(page, 'trigger', 'dialog');
    await page.keyboard.press('Escape');
    await expect(nativeDialog(page)).toBeHidden();

    await openWithTrigger(page, 'trigger', 'dialog');
    await page.evaluate(() =>
      document.querySelector<HTMLGcdsDialogElement>('#dialog').closeDialog(),
    );
    await expect(nativeDialog(page)).toBeHidden();

    expect(await details()).toBe('"confirm";"";null;null;null;');
  });

  test('gcdsCancel fires for the close button and Escape only', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const host = document.querySelector<HTMLGcdsDialogElement>('#dialog');
      host.addEventListener('gcdsCancel', () => {
        host.dataset.cancelCount = String(
          Number(host.dataset.cancelCount ?? 0) + 1,
        );
      });
    });

    await openWithTrigger(page, 'trigger', 'dialog');
    await page.locator('#dialog .dialog__close').click();
    await openWithTrigger(page, 'trigger', 'dialog');
    await page.keyboard.press('Escape');
    await openWithTrigger(page, 'trigger', 'dialog');
    await page.locator('#cancel button').click();
    await expect(nativeDialog(page)).toBeHidden();

    await expect(page.locator('#dialog')).toHaveAttribute(
      'data-cancel-count',
      '2',
    );
  });

  test('data-gcds-close in a nested dialog only closes that dialog', async ({
    page,
  }) => {
    await page.evaluate(() => {
      document.querySelector<HTMLGcdsDialogElement>('#dialog-outer').open =
        true;
    });
    await expect(nativeDialog(page, 'dialog-outer')).toBeVisible();

    await page.locator('#open-inner button').click();
    await expect(nativeDialog(page, 'dialog-inner')).toBeVisible();

    await page.locator('#inner-close button').click();
    await expect(nativeDialog(page, 'dialog-inner')).toBeHidden();
    await expect(nativeDialog(page, 'dialog-outer')).toBeVisible();
    expect(await activeId(page)).toBe('open-inner');
  });

  test('emits gcdsOpen when opened', async ({ page }) => {
    await page.evaluate(() => {
      const host = document.querySelector<HTMLGcdsDialogElement>('#dialog');
      host.addEventListener('gcdsOpen', () => {
        host.dataset.openCount = String(
          Number(host.dataset.openCount ?? 0) + 1,
        );
      });
    });
    await openWithTrigger(page, 'trigger', 'dialog');
    await expect(page.locator('#dialog')).toHaveAttribute(
      'data-open-count',
      '1',
    );
  });

  test('openDialog() and closeDialog() methods', async ({ page }) => {
    await page.evaluate(() =>
      (document.querySelector('#dialog') as HTMLGcdsDialogElement).openDialog(),
    );
    await expect(nativeDialog(page)).toBeVisible();

    await page.evaluate(() =>
      (
        document.querySelector('#dialog') as HTMLGcdsDialogElement
      ).closeDialog(),
    );
    await expect(nativeDialog(page)).toBeHidden();
  });

  test('removing the open attribute closes the dialog', async ({ page }) => {
    await openWithTrigger(page, 'trigger', 'dialog');
    await expect(page.locator('#dialog')).toHaveAttribute('open', '');
    await page.evaluate(() =>
      document.querySelector('#dialog').removeAttribute('open'),
    );
    await expect(nativeDialog(page)).toBeHidden();
  });

  test('Tab never moves focus to the page behind the dialog', async ({
    page,
  }) => {
    await openWithTrigger(page, 'trigger', 'dialog');

    // Tab through every control and back to the close button
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      const onPage = await page.evaluate(() => {
        const active = document.activeElement;
        if (!active || active === document.body) return false;
        return !document.querySelector('#dialog').contains(active);
      });
      expect(onPage).toBe(false);
    }
  });

  test('locks page scroll while open', async ({ page }) => {
    expect(await rootOverflow(page)).toBe('');
    await openWithTrigger(page, 'trigger', 'dialog');
    expect(await rootOverflow(page)).toBe('hidden');

    await page.keyboard.press('Escape');
    await expect(nativeDialog(page)).toBeHidden();
    expect(await rootOverflow(page)).toBe('');
  });

  test('long content scrolls the dialog and keeps header and footer in view', async ({
    page,
  }) => {
    await openWithTrigger(page, 'trigger-long', 'dialog-long');
    const dialog = nativeDialog(page, 'dialog-long');
    const close = page.locator('#dialog-long .dialog__close');
    await expect(close).toBeFocused();

    await page.keyboard.press('PageDown');
    await expect
      .poll(() => dialog.evaluate(el => el.scrollTop))
      .toBeGreaterThan(0);

    await expect(close).toBeInViewport();
    await expect(
      page.locator('#dialog-long [slot="footer"]').first(),
    ).toBeInViewport();
  });

  test.describe('space below the last body element', () => {
    const spaceBelowLast = (page: Page, id: string) =>
      page.evaluate(dialogId => {
        const host = document.getElementById(dialogId);
        const body =
          host.shadowRoot.querySelector<HTMLElement>('.dialog__body');
        const dialog = host.shadowRoot.querySelector('dialog');
        dialog.scrollTop = dialog.scrollHeight;
        const texts = host.querySelectorAll('gcds-text[slot="body"]');
        const last = texts[texts.length - 1].shadowRoot.querySelector('p');
        return Math.round(
          body.getBoundingClientRect().bottom -
            last.getBoundingClientRect().bottom,
        );
      }, id);

    test('merges with the last paragraph margin instead of adding to it', async ({
      page,
    }) => {
      await openWithTrigger(page, 'trigger', 'dialog');
      // gcds-text margin wins over dialog body margin
      expect(await spaceBelowLast(page, 'dialog')).toBe(24);
    });

    test('falls back to the body spacing when the last element has no margin', async ({
      page,
    }) => {
      await page.evaluate(() => {
        document
          .querySelector('#dialog gcds-text[slot="body"]')
          .setAttribute('margin-bottom', '0');
      });
      await openWithTrigger(page, 'trigger', 'dialog');
      await expect.poll(() => spaceBelowLast(page, 'dialog')).toBe(16);
    });

    test('keeps the space when the body scrolls', async ({ page }) => {
      await openWithTrigger(page, 'trigger-long', 'dialog-long');
      await expect(page.locator('#dialog-long .dialog__footer')).toHaveClass(
        /dialog__footer--shadow/,
      );
      expect(await spaceBelowLast(page, 'dialog-long')).toBe(24);
    });
  });

  test('a dialog opened from another dialog returns focus to it', async ({
    page,
  }) => {
    await openWithTrigger(page, 'trigger-parent', 'dialog-parent');
    await openWithTrigger(page, 'open-child', 'dialog-child');

    await page.keyboard.press('Escape');
    await expect(nativeDialog(page, 'dialog-child')).toBeHidden();
    await expect(nativeDialog(page, 'dialog-parent')).toBeVisible();
    expect(await activeId(page)).toBe('open-child');

    expect(await rootOverflow(page)).toBe('hidden');

    await page.keyboard.press('Escape');
    await expect(nativeDialog(page, 'dialog-parent')).toBeHidden();
    expect(await activeId(page)).toBe('trigger-parent');
    expect(await rootOverflow(page)).toBe('');
  });
});

test.describe('gcds-dialog data-gcds-open', () => {
  test('opens the dialog and returns focus to the trigger', async ({
    page,
  }) => {
    await page.locator('#trigger-attr').click();
    await expect(nativeDialog(page)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(nativeDialog(page)).toBeHidden();
    expect(await activeId(page)).toBe('trigger-attr');
  });

  test('does nothing on a disabled button', async ({ page }) => {
    await page.locator('#trigger-disabled').click({ force: true });
    await expect(nativeDialog(page)).toBeHidden();
  });

  test('can be prevented by the trigger click handler', async ({ page }) => {
    await page.evaluate(() => {
      document
        .querySelector('#trigger-attr')
        .addEventListener('click', e => e.preventDefault());
    });
    await page.locator('#trigger-attr').click();
    await expect(nativeDialog(page)).toBeHidden();
  });

  test('switches dialogs and returns focus to the first trigger', async ({
    page,
  }) => {
    await page.evaluate(() => {
      document
        .querySelector('#cancel')
        .setAttribute('data-gcds-open', 'dialog-child');
    });
    await page.locator('#trigger').click();
    await page.locator('#cancel').click();
    await expect(nativeDialog(page)).toBeHidden();
    await expect(nativeDialog(page, 'dialog-child')).toBeVisible();

    await page.keyboard.press('Escape');
    expect(await activeId(page)).toBe('trigger');
  });
});

test.describe('gcds-dialog mobile layouts', () => {
  const PORTRAIT = { width: 390, height: 844 };
  const LANDSCAPE = { width: 844, height: 390 };

  const openWithLayout = async (page: Page, layout: string) => {
    await page.evaluate(value => {
      const host = document.querySelector<HTMLGcdsDialogElement>('#dialog');
      host.layout = value as HTMLGcdsDialogElement['layout'];
      host.open = true;
    }, layout);
    const dialog = nativeDialog(page);
    await expect(dialog).toBeVisible();
    return dialog.evaluate(el => {
      const r = el.getBoundingClientRect();
      return {
        left: Math.round(r.left),
        top: Math.round(r.top),
        right: Math.round(r.right),
        bottom: Math.round(r.bottom),
      };
    });
  };

  test('sheet is attached to the bottom in portrait', async ({ page }) => {
    await page.setViewportSize(PORTRAIT);
    const box = await openWithLayout(page, 'sheet');
    expect(box.left).toBe(0);
    expect(box.right).toBe(PORTRAIT.width);
    expect(box.bottom).toBe(PORTRAIT.height);
  });

  test('sheet is attached to the side in landscape', async ({ page }) => {
    await page.setViewportSize(LANDSCAPE);
    const box = await openWithLayout(page, 'sheet');
    expect(box.top).toBe(0);
    expect(box.bottom).toBe(LANDSCAPE.height);
    expect(box.right).toBe(LANDSCAPE.width);
    expect(box.left).toBeGreaterThan(0);
  });

  [
    ['portrait', PORTRAIT],
    ['landscape', LANDSCAPE],
  ].forEach(([name, size]: [string, typeof PORTRAIT]) => {
    test(`full covers the screen in ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      const box = await openWithLayout(page, 'full');
      expect(box).toEqual({
        left: 0,
        top: 0,
        right: size.width,
        bottom: size.height,
      });
    });
  });

  test('sheet and full buttons share the width in landscape', async ({
    page,
  }) => {
    await page.setViewportSize(LANDSCAPE);
    await openWithLayout(page, 'full');
    const widths = await page.evaluate(() =>
      ['#cancel', '#confirm'].map(id =>
        Math.round(
          document
            .querySelector(id)
            .shadowRoot.querySelector('button')
            .getBoundingClientRect().width,
        ),
      ),
    );
    expect(widths[0]).toBe(widths[1]);
  });

  test('layout has no effect on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const box = await openWithLayout(page, 'full');
    expect(box.left).toBeGreaterThan(0);
    expect(box.top).toBeGreaterThan(0);
    expect(box.right).toBeLessThan(1280);
    expect(box.bottom).toBeLessThan(800);
  });
});

/**
 * Accessibility tests
 * Axe-core rules: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md#wcag-21-level-a--aa-rules
 */
test.describe('gcds-dialog a11y tests', () => {
  test('axe - open dialog', async ({ page }) => {
    await openWithTrigger(page, 'trigger', 'dialog');

    const results = await new AxeBuilder({ page }).include('#dialog').analyze();
    expect(results.violations).toHaveLength(0);
  });

  test('axe - open dialog with scrollable body', async ({ page }) => {
    await openWithTrigger(page, 'trigger-long', 'dialog-long');
    await expect(page.locator('#dialog-long .dialog__footer')).toHaveClass(
      /dialog__footer--shadow/,
    );

    const results = await new AxeBuilder({ page })
      .include('#dialog-long')
      .analyze();
    expect(results.violations).toHaveLength(0);
  });
});
