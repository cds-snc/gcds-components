# gcds-signature



<!-- Auto Generated Below -->


## Overview

The signature is the Government of Canada landmark identifier found in the header or footer.

## Properties

| Property  | Attribute  | Description                                      | Type                        | Default       |
| --------- | ---------- | ------------------------------------------------ | --------------------------- | ------------- |
| `hasLink` | `has-link` | Has link to canada.ca. Only applies to signature | `boolean`                   | `false`       |
| `type`    | `type`     | The type of graphic to render                    | `"signature" \| "wordmark"` | `'signature'` |
| `variant` | `variant`  | The colour variant to render                     | `"colour" \| "white"`       | `'colour'`    |


## Dependencies

### Used by

 - [gcds-footer](../gcds-footer)
 - [gcds-header](../gcds-header)

### Depends on

- [gcds-sr-only](../gcds-sr-only)
- [gcds-link](../gcds-link)

### Graph
```mermaid
graph TD;
  gcds-signature --> gcds-sr-only
  gcds-signature --> gcds-link
  gcds-link --> gcds-icon
  gcds-footer --> gcds-signature
  gcds-header --> gcds-signature
  style gcds-signature fill:#26374a,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
