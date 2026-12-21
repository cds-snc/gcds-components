# gcds-link



<!-- Auto Generated Below -->


## Overview

A link is a navigational element that brings a person to a new page, website, file, or section on the current page.

## Properties

| Property            | Attribute   | Description                                                                                                                                        | Type                                | Default     |
| ------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------- |
| `display`           | `display`   | Sets the display behavior of the link                                                                                                              | `"block" \| "inline"`               | `'inline'`  |
| `download`          | `download`  | The download attribute specifies that the target (the file specified in the href attribute) will be downloaded when a user clicks on the hyperlink | `string`                            | `undefined` |
| `external`          | `external`  | Whether the link is external or not                                                                                                                | `boolean`                           | `false`     |
| `href` _(required)_ | `href`      | The href attribute specifies the URL of the page the link goes to                                                                                  | `string`                            | `undefined` |
| `linkRole`          | `link-role` | Sets the main style of the link.                                                                                                                   | `"default" \| "light"`              | `'default'` |
| `rel`               | `rel`       | The rel attribute specifies the relationship between the current document and the linked document                                                  | `string`                            | `undefined` |
| `size`              | `size`      | Set the link size                                                                                                                                  | `"inherit" \| "regular" \| "small"` | `'inherit'` |
| `target`            | `target`    | The target attribute specifies where to open the linked document                                                                                   | `string`                            | `'_self'`   |
| `type`              | `type`      | The type specifies the media type of the linked document                                                                                           | `string`                            | `undefined` |


## Events

| Event       | Description                                                                    | Type                  |
| ----------- | ------------------------------------------------------------------------------ | --------------------- |
| `gcdsBlur`  | Emitted when the link loses focus.                                             | `CustomEvent<void>`   |
| `gcdsClick` | Emitted when the link has been clicked. Contains the href in the event detail. | `CustomEvent<string>` |
| `gcdsFocus` | Emitted when the link has focus.                                               | `CustomEvent<void>`   |


## Slots

| Slot        | Description                |
| ----------- | -------------------------- |
|             | The default slot           |
| `"default"` | Slot for the link content. |


## Dependencies

### Used by

 - [gcds-breadcrumbs-item](../gcds-breadcrumbs-item)
 - [gcds-card](../gcds-card)
 - [gcds-error-summary](../gcds-error-summary)
 - [gcds-footer](../gcds-footer)
 - [gcds-header](../gcds-header)
 - [gcds-lang-toggle](../gcds-lang-toggle)
 - [gcds-signature](../gcds-signature)

### Depends on

- [gcds-icon](../gcds-icon)

### Graph
```mermaid
graph TD;
  gcds-link --> gcds-icon
  gcds-breadcrumbs-item --> gcds-link
  gcds-card --> gcds-link
  gcds-error-summary --> gcds-link
  gcds-footer --> gcds-link
  gcds-header --> gcds-link
  gcds-lang-toggle --> gcds-link
  gcds-signature --> gcds-link
  style gcds-link fill:#26374a,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
