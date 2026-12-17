import { Config } from '@stencil/core';
import { postcss } from '@stencil/postcss';
import { sass } from '@stencil/sass';
import { inlineSvg } from 'stencil-inline-svg';
import { reactOutputTarget } from '@stencil/react-output-target';
import { angularOutputTarget } from '@stencil/angular-output-target';
import { vueOutputTarget } from '@stencil/vue-output-target';

import {
  vueComponentModels,
  angularValueAccessorBindings,
} from './src/utils/config/config';
// @ts-ignore no types for this package, but it works fine
import { getBannerLines } from './scripts/version-banner';

const customElementsDir = 'dist/components';

export const config: Config = {
  namespace: 'gcds',
  // Version banner on every JS output (gcds.css gets it in scripts/postbuild.js)
  preamble: getBannerLines().join('\n'),
  globalStyle: 'src/assets/css/global.css',
  srcDir: './src',
  outputTargets: [
    reactOutputTarget({
      outDir: '../react/lib/',
      customElementsDir,
    }),
    // TODO: Configure a SSR friendly react output within @gcds-core/components-react
    // reactOutputTarget({
    //   outDir: '../react/ssr/',
    //   hydrateModule: '@gcds-core/components/hydrate',
    //   customElementsDir,
    // }),
    // TODO: Configure a standalone output within @gcds-core/components-angular
    angularOutputTarget({
      // outputType should be set to 'component' for Stencil projects using the dist output. Otherwise if using the custom elements output, outputType should be set to 'scam' or 'standalone'.
      outputType: 'component',
      componentCorePackage: '@gcds-core/components',
      directivesProxyFile: '../angular/src/lib/stencil-generated/components.ts',
      directivesArrayFile: '../angular/src/lib/stencil-generated/index.ts',
      valueAccessorConfigs: angularValueAccessorBindings,
      inlineProperties: true,
    }),
    vueOutputTarget({
      componentCorePackage: '@gcds-core/components',
      proxiesFile: '../vue/lib/components.ts',
      includeImportCustomElements: true,
      includePolyfills: false,
      includeDefineCustomElements: false,
      // TODO: Configure the vue package to work in SSR environments
      // hydrateModule: '@gcds-core/components/hydrate',
      componentModels: vueComponentModels,
      customElementsDir,
    }),
    {
      type: 'dist',
      esmLoaderPath: '../loader',
      isPrimaryPackageOutputTarget: true,
      copy: [
        {
          src: '../../../node_modules/@gcds-core/fonts/fonts/**/*-{latin,latin-ext,cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,devanagari}{,-italic}.woff2',
          dest: 'assets/fonts',
          warn: true,
        },
        {
          src: '../../../node_modules/@gcds-core/fonts/fonts/icons/*.{ttf,woff}',
          dest: 'assets/fonts',
          warn: true,
        },
      ],
    },
    {
      // Copy font assets from 'assets' folder to 'dist' folder to ensure they are included in the build output.
      type: 'dist-custom-elements',
      customElementsExportBehavior: 'single-export-module',
      minify: true,
      externalRuntime: false,
      copy: [
        {
          src: '../../../node_modules/@gcds-core/fonts/fonts/**/*-{latin,latin-ext,cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,devanagari}{,-italic}.woff2',
          dest: 'assets/fonts',
          warn: true,
        },
                {
          src: '../../../node_modules/@gcds-core/fonts/fonts/icons/*.{ttf,woff}',
          dest: 'assets/fonts',
          warn: true,
        },
      ],
    },
    {
      type: 'docs-readme',
    },
    {
      type: 'docs-json',
      file: 'specs/components.json',
      strict: true,
    },
    {
      // Custom Elements Manifest (community standard) for IDEs, Storybook and other tooling.
      // Committed so API changes show up in PR diffs, shipped in the npm package
      // (see "files"), and referenced by "customElements" in package.json.
      type: 'docs-custom-elements-manifest',
      file: 'specs/custom-elements.json',
    },
    {
      type: 'dist-hydrate-script',
    },
    {
      type: 'www',
      serviceWorker: null,
      copy: [
        {src: '**/*.e2e.html' },
        { src: '**/*.visual.html' },
        {
          src: '../../../node_modules/@gcds-core/fonts/fonts/**/*-{latin,latin-ext,cyrillic,cyrillic-ext,greek,greek-ext,vietnamese,devanagari}{,-italic}.woff2',
          dest: 'build/assets/fonts',
          warn: true,
        },
        {
          src: '../../../node_modules/@gcds-core/fonts/fonts/icons/*.{ttf,woff}',
          dest: 'build/assets/fonts',
          warn: true,
        },
      ],
    },
  ],
  docs: {
    markdown: {
      targetComponent: {
        background: '#26374a',
      },
    },
  },
  plugins: [
    postcss({
      plugins: [require('postcss-nested'), require('cssnano')],
    }),
    inlineSvg(),
    sass(),
  ],
  testing: {
    transform: {
      '^.+\\.(ts|tsx|js|jsx|css)$': '@stencil/core/testing/jest-preprocessor',
    },
    setupFiles: ['./src/utils/test/setupMock.js'],
  },
  validatePrimaryPackageOutputTarget: true,
  extras: {
    enableImportInjection: true,
    experimentalScopedSlotChanges: true,
    experimentalSlotFixes: true,
    addGlobalStyleToComponents: false,
  },
};
