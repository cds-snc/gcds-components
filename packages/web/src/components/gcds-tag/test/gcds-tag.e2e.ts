import { AxeBuilder } from '@axe-core/playwright';

import { expect } from '@playwright/test';
import { test } from '../../../../tests/base';

const COLORS = ['blue', 'gray', 'green', 'purple', 'red', 'yellow'];
const SIZES = ['regular', 'small'];

test.describe('gcds-tag', () => {
  test('renders', async ({ page }) => {
    const element = page.locator('gcds-tag').first();

    // Wait for element to attach and become visible, allowing up to 10s
    await element.waitFor({ state: 'attached' });
    await element.waitFor({ state: 'visible' });
    await element.waitFor({ timeout: 10000 });

    // Check if it has the 'hydrated' class
    await expect(element).toHaveClass('hydrated');
  });

  test('renders a non-interactive span', async ({ page }) => {
    const host = page.locator('gcds-tag').first();
    const tag = host.locator('.gcds-tag');

    await expect(tag).toHaveJSProperty('tagName', 'SPAN');
    await expect(host).not.toHaveAttribute('tabindex');
  });
});

test.describe('gcds-tag tooltip', () => {
  test('only truncated tags are focusable and get a tooltip', async ({
    page,
  }) => {
    const short = page.locator('#short-label .gcds-tag');
    const long = page.locator('#long-label .gcds-tag');
    const tooltip = page.locator('#long-label .gcds-tag-tooltip');

    await expect(long).toHaveAttribute('tabindex', '0');
    await expect(short).not.toHaveAttribute('tabindex');
    await expect(page.locator('#short-label .gcds-tag-tooltip')).toHaveCount(0);

    // The full text is already read from the tag, so the tooltip is hidden from screen readers
    await expect(tooltip).toHaveAttribute('aria-hidden', 'true');
    await expect(tooltip).toHaveText('This label is longer than 20 characters');
    await expect(tooltip).toBeHidden();
  });

  test('shows on hover and hides when the pointer leaves', async ({ page }) => {
    const tooltip = page.locator('#long-label .gcds-tag-tooltip');

    await page.locator('#long-label .gcds-tag').hover();
    await expect(tooltip).toBeVisible();

    // Moving onto the tooltip keeps it open
    await tooltip.locator('.gcds-tag-tooltip-bubble').hover();
    await expect(tooltip).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(tooltip).toBeHidden();
  });

  test('shows on keyboard focus and hides on Escape and blur', async ({
    page,
  }) => {
    const tooltip = page.locator('#long-label .gcds-tag-tooltip');

    await page.keyboard.press('Tab');
    await expect(page.locator('#long-label .gcds-tag')).toBeFocused();
    await expect(tooltip).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();

    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(tooltip).toBeVisible();

    await page.keyboard.press('Shift+Tab');
    await expect(tooltip).toBeHidden();
  });

  test('has no accessibility violations while open', async ({ page }) => {
    await page.locator('#long-label .gcds-tag').hover();
    await expect(page.locator('#long-label .gcds-tag-tooltip')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .include('#long-label')
      .analyze();

    expect(results.violations).toHaveLength(0);
  });
});

test.describe('gcds-tag tooltip position', () => {
  const boxes = async (page, id: string) => {
    await page.locator(`#${id} .gcds-tag`).hover();
    const bubble = page.locator(`#${id} .gcds-tag-tooltip-bubble`);
    await expect(bubble).toBeVisible();

    return {
      tag: await page.locator(`#${id} .gcds-tag`).boundingBox(),
      bubble: await bubble.boundingBox(),
      position: await page
        .locator(`#${id} .gcds-tag-tooltip`)
        .getAttribute('class'),
    };
  };

  test('top (default)', async ({ page }) => {
    const { tag, bubble, position } = await boxes(page, 'position-top');
    expect(position).toContain('position-top');
    expect(bubble.y + bubble.height).toBeLessThanOrEqual(tag.y);
  });

  test('bottom', async ({ page }) => {
    const { tag, bubble, position } = await boxes(page, 'position-bottom');
    expect(position).toContain('position-bottom');
    expect(bubble.y).toBeGreaterThanOrEqual(tag.y + tag.height);
  });

  test('right', async ({ page }) => {
    const { tag, bubble, position } = await boxes(page, 'position-right');
    expect(position).toContain('position-right');
    expect(bubble.x).toBeGreaterThanOrEqual(tag.x + tag.width);
  });

  test('left', async ({ page }) => {
    const { tag, bubble, position } = await boxes(page, 'position-left');
    expect(position).toContain('position-left');
    expect(bubble.x + bubble.width).toBeLessThanOrEqual(tag.x);
  });

  test('flips to the opposite side when there is no room', async ({ page }) => {
    const { tag, bubble, position } = await boxes(page, 'position-left-flip');
    expect(position).toContain('position-right');
    expect(bubble.x).toBeGreaterThanOrEqual(tag.x + tag.width);
  });

  test('stays inside the viewport', async ({ page }) => {
    const { bubble } = await boxes(page, 'position-left');
    const viewport = page.viewportSize();
    expect(bubble.x).toBeGreaterThanOrEqual(0);
    expect(bubble.x + bubble.width).toBeLessThanOrEqual(viewport.width);
  });
});

test.describe('gcds-tag tooltip on touch devices', () => {
  test.use({ hasTouch: true });

  test('a tap toggles the tooltip and a tap outside closes it', async ({
    page,
  }) => {
    const tag = page.locator('#long-label .gcds-tag');
    const tooltip = page.locator('#long-label .gcds-tag-tooltip');

    await tag.tap();
    await expect(tooltip).toBeVisible();

    await tag.tap();
    await expect(tooltip).toBeHidden();

    await tag.tap();
    await expect(tooltip).toBeVisible();

    await page.locator('#short-label').tap();
    await expect(tooltip).toBeHidden();
  });
});

/**
 * Accessibility tests
 * Axe-core rules: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md#wcag-21-level-a--aa-rules
 */

test.describe('gcds-tag a11y tests', () => {
  for (const color of COLORS) {
    for (const size of SIZES) {
      test(`Colour contrast - ${color} ${size}`, async ({ page }) => {
        const selector = `gcds-tag[color="${color}"][size="${size}"]`;
        await expect(page.locator(selector).first()).toHaveClass('hydrated');

        const results = await new AxeBuilder({ page })
          .withRules(['color-contrast-enhanced'])
          .include(selector)
          .analyze();

        expect(results.passes.length).toBeGreaterThan(0);
        expect(results.violations).toHaveLength(0);
      });
    }
  }

  test('truncates a label longer than 20 characters with an ellipsis', async ({
    page,
  }) => {
    const text = (id: string) =>
      page.locator(`#${id}`).locator('.gcds-tag-text');

    const isTruncated = (id: string) =>
      text(id).evaluate(el => el.scrollWidth > el.clientWidth);

    expect(await isTruncated('long-label')).toBe(true);
    expect(await isTruncated('short-label')).toBe(false);
    await expect(text('long-label')).toHaveCSS('text-overflow', 'ellipsis');
    await expect(page.locator('#long-label')).toContainText(
      'This label is longer than 20 characters',
    );
  });

  test('Tags in a list are announced as a list', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .withRules(['list', 'listitem'])
      .include('ul')
      .analyze();

    expect(results.passes.length).toBeGreaterThan(0);
    expect(results.violations).toHaveLength(0);
  });
});
