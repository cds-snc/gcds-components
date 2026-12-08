
import { test as base, type Page } from '@playwright/test';
import path from 'path';

/**
 * Set DEBUG_VISUAL_FONTS=true to enable font diagnostics.
 */
const DEBUG_FONTS = process.env.DEBUG_VISUAL_FONTS === 'true';

/**
 * Find GCDS components inside a DOM tree, including nested Shadow DOM.
 *
 * Only traverses into Shadow DOM belonging to GCDS components.
 */
const findGcdsElements = (root: ParentNode): Element[] => {
  const results: Element[] = [];

  const elements = Array.from(root.querySelectorAll('*'));

  for (const element of elements) {
    if (!element.tagName.toLowerCase().startsWith('gcds-')) {
      continue;
    }

    results.push(element);

    if (element.shadowRoot) {
      results.push(...findGcdsElements(element.shadowRoot));
    }
  }

  return results;
};

/**
 * Wait for GCDS components inside preview regions to hydrate.
 */
const waitForGcdsHydration = async (page: Page) => {
  await page.waitForFunction(
    () => {
      const previews = document.querySelectorAll('.preview-component');

      if (previews.length === 0) {
        return false;
      }

      const findElements = (root: ParentNode): Element[] => {
        const results: Element[] = [];

        for (const element of Array.from(root.querySelectorAll('*'))) {
          if (!element.tagName.toLowerCase().startsWith('gcds-')) {
            continue;
          }

          results.push(element);

          if (element.shadowRoot) {
            results.push(...findElements(element.shadowRoot));
          }
        }

        return results;
      };

      for (const preview of previews) {
        const gcdsElements = findElements(preview);

        if (
          !gcdsElements.every((element) =>
            element.classList.contains('hydrated'),
          )
        ) {
          return false;
        }
      }

      return true;
    },
    { timeout: 30000 },
  );
};

/**
 * Explicitly load the primary GCDS fonts.
 *
 * These are the core typography fonts:
 * - Lato 700: headings
 * - Noto Sans 400: body text
 * - Noto Sans Mono 400: monospace text
 * - gcds-icons: component icons
 */
const waitForFonts = async (page: Page) => {
  const fontDefinitions = [
    '700 16px "Lato"',
    '400 16px "Noto Sans"',
    '400 16px "Noto Sans Mono"',
    'normal 16px "gcds-icons"',
  ];

  await page.evaluate(async (fonts) => {
    const loadedFonts = await Promise.all(
      fonts.map((font) => document.fonts.load(font)),
    );

    await document.fonts.ready;

    const missingFonts = fonts.filter(
      (_, index) => loadedFonts[index].length === 0,
    );

    if (missingFonts.length > 0) {
      throw new Error(
        `No matching font faces found: ${missingFonts.join(', ')}`,
      );
    }

    const failedFonts = Array.from(document.fonts).filter(
      (font) => font.status === 'error',
    );

    if (failedFonts.length > 0) {
      throw new Error(
        `Font loading errors: ${failedFonts
          .map((font) => `${font.family} (${font.weight})`)
          .join(', ')}`,
      );
    }
  }, fontDefinitions);

  // Allow one browser rendering frame after loading.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      ),
  );
};

/**
 * Inspect typography inside GCDS component Shadow DOM.
 *
 * Only runs when DEBUG_VISUAL_FONTS=true.
 */
const inspectComponentFonts = async (page: Page) => {
  const results = await page.evaluate(() => {
    const fonts: Array<{
      component: string;
      element: string;
      fontFamily: string;
      fontWeight: string;
      fontStyle: string;
      fontSize: string;
      fontStatus: string;
    }> = [];

    const typographySelectors = [
      'p',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'span',
      'label',
      'button',
      'a',
      'input',
      'textarea',
      'legend',
    ].join(',');

    const inspectRoot = (root: ParentNode, component: string) => {
      root.querySelectorAll(typographySelectors).forEach((element) => {
        const el = element as HTMLElement;

        if (!el.textContent?.trim() && !['INPUT', 'TEXTAREA'].includes(el.tagName)) {
          return;
        }

        const style = getComputedStyle(el);

        const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

        fonts.push({
          component,
          element: el.tagName.toLowerCase(),
          fontFamily: style.fontFamily,
          fontWeight: style.fontWeight,
          fontStyle: style.fontStyle,
          fontSize: style.fontSize,
          fontStatus: document.fonts.check(
            font,
            el.textContent?.trim() || 'A',
          )
            ? 'available'
            : 'not available',
        });
      });

      // Inspect nested GCDS components.
      root.querySelectorAll('*').forEach((element) => {
        if (
          element.tagName.toLowerCase().startsWith('gcds-') &&
          element.shadowRoot
        ) {
          inspectRoot(
            element.shadowRoot,
            element.tagName.toLowerCase(),
          );
        }
      });
    };

    document.querySelectorAll('.preview-component').forEach((preview) => {
      inspectRoot(preview, 'preview');

      if (preview.shadowRoot) {
        inspectRoot(preview.shadowRoot, 'preview');
      }
    });

    return fonts;
  });

  if (results.length > 0) {
    console.table(results);
  } else {
    console.log('No GCDS typography elements found.');
  }
};

export const test = base.extend({
  page: async ({ page }: { page: Page }, use, testInfo) => {
    const filePath = testInfo.file;

    const baseFileName = path
      .basename(filePath)
      .replace('.visual.ts', '.visual.html');

    const componentName = path
      .basename(filePath)
      .replace('.visual.ts', '');

    await page.goto(
      `/components/${componentName}/test/${baseFileName}`,
      {
        waitUntil: 'domcontentloaded',
      },
    );

    // Wait for GCDS components to hydrate.
    await waitForGcdsHydration(page);

    // Explicitly load the primary GCDS fonts.
    await waitForFonts(page);

    // Optional font diagnostics.
    if (DEBUG_FONTS) {
      await inspectComponentFonts(page);
    }

    await use(page);
  },
});