import { AxeBuilder } from '@axe-core/playwright';

import { expect } from '@playwright/test';
import { test } from '../../../../tests/base';

test.describe('gcds-card', () => {
  test('renders after required properties arrive on separate updates', async ({ page }) => {
    const card = await page.evaluateHandle(async () => {
      const field = document.createElement('gcds-card');
      document.body.append(field);
      await field.componentOnReady();
      return field;
    });
    await card.evaluate(el => { el.cardTitle = 'Service'; });
    await page.waitForFunction(el => el.getAttribute('card-title') === 'Service', card);
    await card.evaluate(el => { el.href = '/service'; });
    await expect.poll(() => card.evaluate(el => !!el.shadowRoot.querySelector('a, gcds-link'))).toBe(true);
  });

  test('renders', async ({ page }) => {
    const element = page.locator('gcds-card');

    // Wait for element to attach and become visible, allowing up to 10s
    await element.waitFor({ state: 'attached' });
    await element.waitFor({ state: 'visible' });
    await element.waitFor({ timeout: 10000 });

    // Check if it has the 'hydrated' class
    await expect(element).toHaveClass('hydrated');
  });

  test('fires gcdsClick and click event', async ({ page }) => {
    await page.goto('/components/gcds-card/test/gcds-card.e2e.html');

    const gcdsClick = await page.spyOnEvent('gcdsClick');
    const click = await page.spyOnEvent('click');

    await page.locator('a').click();

    expect(gcdsClick.events).toHaveLength(1);
    expect(click.events).toHaveLength(1);
  });

  test('follows the card link when the description text is clicked', async ({
    page,
  }) => {
    await page.goto('/components/gcds-card/test/gcds-card.e2e.html');

    const gcdsClick = await page.spyOnEvent('gcdsClick');
    const click = await page.spyOnEvent('click');

    await page
      .locator('gcds-card')
      .getByText('This is a card with an img and possibly more')
      .first()
      .click();

    expect(gcdsClick.events).toHaveLength(1);
    expect(click.events).toHaveLength(1);
    await expect(page).toHaveURL(/#red$/);
  });
});

/*
 * Accessibility tests
 * Axe-core rules: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md#wcag-21-level-a--aa-rules
 */

test.describe('gcds-card a11y tests', () => {
  test('Colour contrast', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .withRules(['color-contrast-enhanced'])
      .analyze();
    expect(results.violations).toHaveLength(0);
  });

  test('Link name', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .withRules(['link-name'])
      .analyze();
    expect(results.violations).toHaveLength(0);
  });

  test('Keyboard focus', async ({ page }) => {
    const linkText = await page.locator('.gcds-card__title').textContent();

    await page.keyboard.press('Tab');

    expect(
      await page.evaluate(
        () =>
          window.document.activeElement?.shadowRoot?.activeElement
            ?.textContent || '',
      ),
    ).toEqual(linkText);
  });

  test('Alt text - no alt text', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .withRules(['image-alt'])
      .analyze();
    expect(results.violations).toHaveLength(0);
  });

  test('Alt text w/ img-alt prop', async ({ page }) => {
    await page
      .locator('gcds-card')
      .evaluate(el => ((el as HTMLGcdsCardElement).imgAlt = ''));

    await page.waitForChanges();

    const results = await new AxeBuilder({ page })
      .withRules(['image-alt'])
      .analyze();
    expect(results.violations).toHaveLength(0);
  });
});
