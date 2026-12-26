# gcds-tag

<!-- Auto Generated Below -->


## Overview

A tag is a static label used to categorize, identify, or describe content.

## Properties

| Property          | Attribute          | Description                                                                                                                                  | Type                                                           | Default     |
| ----------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `color`           | `color`            | Sets the colour of the tag. Tag colours are decorative and don't carry meaning.                                                              | `"blue" \| "gray" \| "green" \| "purple" \| "red" \| "yellow"` | `'gray'`    |
| `size`            | `size`             | Sets the size of the tag.                                                                                                                    | `"regular" \| "small"`                                         | `'regular'` |
| `tooltipPosition` | `tooltip-position` | Sets the preferred side for the tooltip shown when the tag text is truncated. The tooltip moves to another side if there is not enough room. | `"bottom" \| "left" \| "right" \| "top"`                       | `'top'`     |


## Slots

| Slot        | Description                                                                                                                  |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
|             | The default slot                                                                                                             |
| `"default"` | Slot for the tag text. Text longer than 20 characters is truncated with an ellipsis and the full text is shown in a tooltip. |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
