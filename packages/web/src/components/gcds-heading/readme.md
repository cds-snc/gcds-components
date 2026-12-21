# gcds-heading



<!-- Auto Generated Below -->


## Overview

A heading is a title that establishes levels of hierarchy to organize page content into a structure and matches Canada.ca typography styles.

## Properties

| Property           | Attribute         | Description                                                                                                                                | Type                                                                                                                                                                                                                                                                                   | Default     |
| ------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `characterLimit`   | `character-limit` | Sets the line length to a maximum amount of characters per line for each heading level, ensuring a comfortable, accessible reading length. | `boolean`                                                                                                                                                                                                                                                                              | `true`      |
| `headingRole`      | `heading-role`    | Sets the main style of the heading.                                                                                                        | `"light" \| "primary" \| "secondary"`                                                                                                                                                                                                                                                  | `'primary'` |
| `marginBottom`     | `margin-bottom`   | Adds margin below the heading. The default margin-botttom is 300.                                                                          | `"0" \| "100" \| "1000" \| "1050" \| "1100" \| "1150" \| "1200" \| "125" \| "1250" \| "150" \| "175" \| "200" \| "225" \| "25" \| "250" \| "300" \| "350" \| "400" \| "450" \| "50" \| "500" \| "550" \| "600" \| "650" \| "700" \| "75" \| "750" \| "800" \| "850" \| "900" \| "950"` | `'300'`     |
| `marginTop`        | `margin-top`      | Adds margin above the heading. The default margin-top for h1 is set to 0, while for h2 to h6 headings, it's 600.                           | `"0" \| "100" \| "1000" \| "1050" \| "1100" \| "1150" \| "1200" \| "125" \| "1250" \| "150" \| "175" \| "200" \| "225" \| "25" \| "250" \| "300" \| "350" \| "400" \| "450" \| "50" \| "500" \| "550" \| "600" \| "650" \| "700" \| "75" \| "750" \| "800" \| "850" \| "900" \| "950"` | `undefined` |
| `tag` _(required)_ | `tag`             | Sets the appropriate HTML tag for the selected level.                                                                                      | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6"`                                                                                                                                                                                                                                         | `undefined` |


## Slots

| Slot        | Description                  |
| ----------- | ---------------------------- |
|             | The default slot             |
| `"default"` | Slot for the heading content |


## Dependencies

### Used by

 - [gcds-dialog](../gcds-dialog)
 - [gcds-error-summary](../gcds-error-summary)
 - [gcds-notice](../gcds-notice)
 - [gcds-stepper](../gcds-stepper)
 - [gcds-table](../gcds-table)

### Graph
```mermaid
graph TD;
  gcds-dialog --> gcds-heading
  gcds-error-summary --> gcds-heading
  gcds-notice --> gcds-heading
  gcds-stepper --> gcds-heading
  gcds-table --> gcds-heading
  style gcds-heading fill:#26374a,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
