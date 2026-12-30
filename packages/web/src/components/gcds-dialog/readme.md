# gcds-dialog



<!-- Auto Generated Below -->


## Overview

The modal dialog is a window that appears over page content and limits interaction to the dialog until it's closed.
Add `data-gcds-open` with the dialog's `id` to any element to open it, and `data-gcds-close` to any element inside to close it.

## Properties

| Property                   | Attribute      | Description                                                                                                                                                                                                            | Type                              | Default      |
| -------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------ |
| `dialogTitle` _(required)_ | `dialog-title` | The dialog title, it's also the accessible name of the dialog.                                                                                                                                                         | `string`                          | `undefined`  |
| `layout`                   | `layout`       | Sets the layout on small screens and phones in landscape. Has no effect on larger screens. - centered: a box in the middle of the screen - sheet: attached to the bottom of the screen - full: covers the whole screen | `"centered" \| "full" \| "sheet"` | `'centered'` |
| `open`                     | `open`         | Controls the visibility of the dialog. Adding the attribute opens the dialog, removing it closes it.                                                                                                                   | `boolean`                         | `false`      |
| `size`                     | `size`         | Sets the maximum width of the dialog on larger screens, and of the centered and sheet layouts on phones in landscape.                                                                                                  | `"lg" \| "md" \| "sm"`            | `'md'`       |


## Events

| Event        | Description                                                                                               | Type                  |
| ------------ | --------------------------------------------------------------------------------------------------------- | --------------------- |
| `gcdsCancel` | Emitted before the dialog closes from the close button or Escape. Use `preventDefault()` to keep it open. | `CustomEvent<void>`   |
| `gcdsClose`  | Emitted after the dialog closes. `detail` is the `data-gcds-close` value, or `null`.                      | `CustomEvent<string>` |
| `gcdsOpen`   | Emitted when the dialog opens.                                                                            | `CustomEvent<void>`   |


## Methods

### `closeDialog() => Promise<void>`

Close the dialog. Focus returns to the element that opened it.

#### Returns

Type: `Promise<void>`



### `openDialog() => Promise<void>`

Open the dialog.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                                                                                    |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `"body"`   | Slot for the main message or task of the dialog.                                               |
| `"footer"` | Slot for the dialog actions, such as confirm or cancel buttons. Place the primary action last. |


## Dependencies

### Used by

 - [gcds-table](../gcds-table)

### Depends on

- [gcds-heading](../gcds-heading)
- [gcds-icon](../gcds-icon)

### Graph
```mermaid
graph TD;
  gcds-dialog --> gcds-heading
  gcds-dialog --> gcds-icon
  gcds-table --> gcds-dialog
  style gcds-dialog fill:#26374a,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
