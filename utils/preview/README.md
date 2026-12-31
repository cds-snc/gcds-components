# PR previews

Every pull request against `main` gets a preview site built by AWS Amplify. It shows the components from the PR's code:

- The web component pages.
- The React, Vue and Angular test apps.
- A code builder for every component.

Amplify builds the preview when the PR opens and rebuilds it on each push. It removes the preview when the PR closes. Nothing is built for `main` itself.

## Where to find it

The PR's checks include an Amplify check whose **Details** link opens the preview. The address looks like this:

```
https://pr-<PR number>.<Amplify app id>.amplifyapp.com
```

| Path | What it is |
| --- | --- |
| `/` | Landing page linking to everything below |
| `/code-builder/?component=gcds-button` | Code builder, with a side nav for every component |
| `/web.html` | `packages/web/src/index.html`, the web component dev page |
| `/gcds.html`, `/error-summary.html` | The other pages in `packages/web/src` |
| `/components/<tag>/test/<tag>.e2e.html` | The e2e and visual test pages |
| `/react/`, `/vue/`, `/angular/` | The framework test apps in `packages/*/tests/app` |

## How it's built

| File | Purpose |
| --- | --- |
| `utils/scripts/build-preview.sh` | Builds `preview-dist/` (run it with `npm run build:preview`). |
| `utils/scripts/serve-preview.json` | Rewrite rules for `npm run serve:preview`, matching Amplify's. |
| `utils/preview/code-builder.html` | The code builder page. |
| `packages/web/src/components/<tag>/<tag>.code-builder.html` | Starting markup for each component in the code builder. |

The Amplify app is defined in Terraform in [cds-snc/gcds-terraform](https://github.com/cds-snc/gcds-terraform), under `terragrunt/aws/components-preview`. That includes:

- `build_spec/amplify.yml`, the build spec. It runs `npm ci`, `npm run build`, then `npm run build:preview`, and publishes `preview-dist/`.
- The setting that turns on PR previews only (nothing is built for `main`).
- The rewrite rules for the test apps.

Changing the build commands means a change in gcds-terraform. Don't add an `amplify.yml` to this repo: Amplify would use it instead of the Terraform build spec.

### Run it locally

```bash
npm run build
npm run build:preview
npm run serve:preview
```

Open the address `serve` prints (usually `http://localhost:3000`). Use `serve:preview` rather than another static server: the React and Vue apps load each page in full, so the server has to send any path under `/react/`, `/vue/` or `/angular/` to that app's `index.html`.

## The code builder

The code builder uses [`@gcds-extensions/code-display`](https://www.npmjs.com/package/@gcds-extensions/code-display), the same component as the code builder on the GC Design System docs site. The page loads it from jsDelivr.

- **Attribute, slot and event controls** come from `packages/web/specs/components.json`, which `npm run build` regenerates. Added, renamed or removed props show up on their own.
  - Props with a fixed set of values get a select.
  - Boolean props get true/false.
  - Everything else gets a text input.
  - Props that can only be set from JavaScript (no attribute) are left out.
- **The side nav** lists every component in `components.json`.
- **The starting markup** is the component's `<tag>.code-builder.html` file. Its first top-level element must be the component itself: the builder applies controls to this element and includes it in the generated code.

  ```html
  <gcds-button>
    Button label
  </gcds-button>
  ```

  Don't wrap the component in another element: attribute changes would apply to the wrapper, and slot edits could replace its contents.

  Any later top-level elements are **preview actions**. They're shown above the builder, aren't controlled by it and aren't included in the generated code. Group related actions in a top-level `.code-builder-actions` container:

  ```html
  <gcds-dialog id="dialog-example" dialog-title="Delete this component?">
    <gcds-text slot="body">This action cannot be undone.</gcds-text>
  </gcds-dialog>

  <div class="code-builder-actions">
    <gcds-button data-gcds-open="dialog-example">Open dialog to preview</gcds-button>
  </div>
  ```

  Elements nested inside the component remain part of the generated markup.

  If the file is missing, the builder starts from an empty `<gcds-new-thing></gcds-new-thing>`.

## Adding or changing a component

The general checklists are in [DEVELOPMENT.md](../../DEVELOPMENT.md). For the preview, most things update on their own: the code builder's side nav and controls, the test pages list, and `/web.html`. The only preview file to keep up to date by hand is the component's `<tag>.code-builder.html`, which you add for a new component and update when a prop it uses is renamed or removed.

## Things to know

- **Links in the test apps:** the React and Vue test apps are built with a base path (`/react/`, `/vue/`), so their links must be relative. See [Links in the test apps](../../DEVELOPMENT.md#links-in-the-test-apps).
- **CSS shortcuts:** pages link `@gcds-core/css-shortcuts@latest` on the CDN. The build replaces `@latest` with the version the test apps' `package.json` installs, so the whole preview matches the build. `code-display` comes from jsDelivr at any 1.x version.
- **Angular test app:** the preview builds it with the development configuration. The production bundle size limits (1 MB) fail because the app bundles every component.
- **React test app:** `vite.config.ts` dedupes `react` and `react-dom`. Without that, the linked `@gcds-core/components-react` package brings its own copy of React and the production build crashes.
