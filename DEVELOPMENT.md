# Developing components

Checklists for adding a component or changing one. For setting up the repo and running the visual regression tests, see [CONTRIBUTING.md](CONTRIBUTING.md).

Components are written once, as Stencil web components in `packages/web`. The React, Vue and Angular packages are wrappers that `npm run build` generates from them.

## Adding a new component

Write by hand:

1. **The component:** `<tag>.tsx` and `<tag>.css` in `packages/web/src/components/<tag>/`.
2. **Tests**, in `packages/web/src/components/<tag>/test/`:
   - `<tag>.spec.ts`: unit tests.
   - `<tag>.e2e.ts` and `<tag>.e2e.html`: end-to-end tests and the page they run against.
   - `<tag>.visual.ts` and `<tag>.visual.html`: visual regression tests and their page.
   - Visual snapshots: run the **Update visual snapshots** workflow in GitHub Actions on your branch. Don't commit snapshots made on your own machine (see [Running the visual regression tests](CONTRIBUTING.md#running-the-visual-regression-tests)).
3. **The dev page:** an example section in `packages/web/src/index.html`, the page `npm start` serves.
4. **The code builder markup:** `packages/web/src/components/<tag>/<tag>.code-builder.html`, the starting markup for the component in the PR preview's code builder. The first top-level element must be the component itself so the controls target it. See [utils/preview/README.md](utils/preview/README.md#the-code-builder).
5. **Form components only:** add the tag to `angularValueAccessorBindings` and `vueComponentModels` in `packages/web/src/utils/config/config.ts`. This makes Angular forms (`ngModel`) and Vue `v-model` work with it.
6. **Framework test apps, if the component needs testing in React, Vue or Angular:** in each app in `packages/<framework>/tests/app`, add a page, a route, a link on the Home page and an e2e spec in `packages/<framework>/tests/e2e`. In the React and Vue apps, use relative links (`href="my-page"`, and `href="./"` back to Home), not links starting with `/` (see [Links in the test apps](#links-in-the-test-apps)).

Then run `npm run build` and commit what it regenerates:

- `packages/web/src/components.d.ts`
- the component's `readme.md`
- `packages/web/specs/`
- `packages/angular/src/lib/stencil-generated/`
- `packages/vue/lib/components.ts`

The "Build components" PR check fails if `custom-elements.json`, `web-types.json` or `vscode-data.json` in `packages/web/specs/` are out of date.

Outside this repo, add the component's docs pages and code builder data to [cds-snc/gcds-docs](https://github.com/cds-snc/gcds-docs).

## Changing an existing component

For example, adding, renaming or removing a prop, slot or event.

1. **Regenerate:** change the `.tsx`, run `npm run build:web`, and commit the files it regenerates (listed above).
2. **Tests:** update the tests and the `*.e2e.html` and `*.visual.html` pages. If screenshots change, run the **Update visual snapshots** workflow on your branch.
3. **Old usage:** update anything that still uses a renamed or removed prop. Nothing checks these, so old usage stops working without an error:
   - the component's `<tag>.code-builder.html`
   - `packages/web/src/index.html`
   - the Vue and Angular test app pages. React's camelCase props are type-checked when the React app builds.
4. **Form values or events:** if the change affects them, update `packages/web/src/utils/config/config.ts`.
5. **Breaking changes:** removing or renaming a prop, slot or event is a breaking change. Use `feat!:` or a `BREAKING CHANGE:` footer in the commit message so release-please makes a major release.
6. **gcds-docs:** update the component's docs pages and its code builder data in [cds-snc/gcds-docs](https://github.com/cds-snc/gcds-docs). The docs site's code builder data is copied by hand for each version, so it doesn't pick up changes from this repo.

## Links in the test apps

The React and Vue test apps use relative links, such as `href="forms"` and `href="./"` back to Home. Links like that work at `/` when you run the app locally or in e2e tests, and also under `/react/` and `/vue/` in the PR preview. A link starting with `/` works locally but breaks in the preview. The routers take the base path from Vite (`import.meta.env.BASE_URL`), and the Angular app uses `routerLink`, which handles it already.
