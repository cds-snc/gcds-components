import {
  Component,
  Element,
  Host,
  Listen,
  Watch,
  Prop,
  State,
  h,
} from '@stencil/core';

type Position = 'top' | 'right' | 'bottom' | 'left';

/**
 * A tag is a static label used to categorize, identify, or describe content.
 *
 * @slot default - Slot for the tag text. Text longer than 20 characters is truncated
 * with an ellipsis and the full text is shown in a tooltip.
 */
@Component({
  tag: 'gcds-tag',
  styleUrl: 'gcds-tag.css',
  shadow: true,
})
export class GcdsTag {
  @Element() el: HTMLElement;

  private tagEl?: HTMLSpanElement;
  private textEl?: HTMLSpanElement;
  private tooltipEl?: HTMLSpanElement;

  private resizeObserver?: ResizeObserver;
  private mutationObserver?: MutationObserver;

  // Triggers that keep the tooltip open
  private hovered = false;
  private focused = false;
  private pinned = false;
  private dismissed = false;
  private lastPointerTime = 0;

  /**
   * Props
   */

  /**
   * Sets the colour of the tag.
   * Tag colours are decorative and don't carry meaning.
   */
  @Prop({ mutable: true }) color?:
    | 'blue'
    | 'gray'
    | 'green'
    | 'purple'
    | 'red'
    | 'yellow' = 'gray';

  @Watch('color')
  validateColor(newValue: string) {
    const values = ['blue', 'gray', 'green', 'purple', 'red', 'yellow'];

    if (!values.includes(newValue)) {
      this.color = 'gray';
    }
  }

  /**
   * Sets the size of the tag.
   */
  @Prop({ mutable: true }) size?: 'regular' | 'small' = 'regular';

  @Watch('size')
  validateSize(newValue: string) {
    const values = ['regular', 'small'];

    if (!values.includes(newValue)) {
      this.size = 'regular';
    }
  }

  /**
   * Sets the preferred side for the tooltip shown when the tag text is truncated.
   * The tooltip moves to another side if there is not enough room.
   */
  @Prop({ mutable: true }) tooltipPosition?:
    | 'top'
    | 'right'
    | 'bottom'
    | 'left' = 'top';

  @Watch('tooltipPosition')
  validateTooltipPosition(newValue: string) {
    const values = ['top', 'right', 'bottom', 'left'];

    if (!values.includes(newValue)) {
      this.tooltipPosition = 'top';
    }

    if (this.tooltipOpen) {
      this.positionTooltip();
    }
  }

  /**
   * States
   */

  /**
   * Whether the tag text is cut off with an ellipsis
   */
  @State() isTruncated = false;

  /**
   * Whether the tooltip with the full text is visible
   */
  @State() tooltipOpen = false;

  /**
   * Side of the tag the tooltip is currently shown on
   */
  @State() currentPosition: Position = 'top';

  /**
   * Full tag text shown in the tooltip
   */
  @State() fullText = '';

  /**
   * Events
   */

  @Listen('pointerenter')
  handlePointerEnter(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;

    this.hovered = true;
    this.dismissed = false;
    this.updateTooltip();
  }

  @Listen('pointerleave')
  handlePointerLeave(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;

    this.hovered = false;
    this.updateTooltip();
  }

  @Listen('pointerdown')
  handlePointerDown() {
    this.lastPointerTime = Date.now();
  }

  @Listen('pointerup')
  handlePointerUp(e: PointerEvent) {
    this.lastPointerTime = Date.now();

    // Touch and pen have no hover, so a tap toggles the tooltip
    if (e.pointerType === 'mouse' || !this.isTruncated) return;

    this.pinned = !this.pinned;
    this.dismissed = false;
    this.updateTooltip();
  }

  @Listen('pointerdown', { target: 'document' })
  handleOutsidePointerDown(e: PointerEvent) {
    if (!this.tooltipOpen || e.composedPath().includes(this.el)) return;

    this.pinned = false;
    this.hovered = false;
    this.updateTooltip();
  }

  @Listen('keydown', { target: 'document' })
  handleKeyDown(e: KeyboardEvent) {
    if (!this.tooltipOpen || e.key !== 'Escape') return;

    this.pinned = false;
    this.dismissed = true;
    this.updateTooltip();
  }

  @Listen('scroll', { target: 'document', capture: true, passive: true })
  @Listen('resize', { target: 'window', passive: true })
  handleViewportChange() {
    if (this.tooltipOpen) {
      this.positionTooltip();
    }
  }

  private handleFocus = () => {
    // Focus this soon after a pointer press is from the pointer, not the keyboard
    const pointerFocusWindow = 500;

    // Ignore focus caused by a tap, since the tap already toggled the tooltip
    if (Date.now() - this.lastPointerTime < pointerFocusWindow) return;

    this.focused = true;
    this.dismissed = false;
    this.updateTooltip();
  };

  private handleBlur = () => {
    this.focused = false;
    this.pinned = false;
    this.updateTooltip();
  };

  /**
   * Tooltip
   */

  private updateTooltip() {
    this.tooltipOpen =
      this.isTruncated &&
      !this.dismissed &&
      (this.hovered || this.focused || this.pinned);
  }

  private checkTruncation = () => {
    if (!this.textEl) return;

    this.fullText = this.el.textContent.replace(/\s+/g, ' ').trim();
    // A width of 0 means the tag is hidden or still loading
    this.isTruncated =
      this.textEl.clientWidth > 0 &&
      this.textEl.scrollWidth > this.textEl.clientWidth;
    this.updateTooltip();

    if (this.tooltipOpen) {
      this.positionTooltip();
    }
  };

  private positionTooltip() {
    const tooltip = this.tooltipEl;
    const bubble = tooltip?.firstElementChild;
    if (!tooltip || !bubble || !this.tagEl) return;

    const tag = this.tagEl.getBoundingClientRect();
    const box = tooltip.getBoundingClientRect();
    const { width, height } = bubble.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;

    // Space taken by the arrow and offset, read from the current position
    const space = ['top', 'bottom'].includes(this.currentPosition)
      ? box.height - height
      : box.width - width;

    const fits: Record<Position, boolean> = {
      top: tag.top - height - space >= 0,
      bottom: tag.bottom + height + space <= viewportHeight,
      left: tag.left - width - space >= 0,
      right: tag.right + width + space <= viewportWidth,
    };

    // Sides to try, in order, when the side set by tooltip-position has no room
    const fallbacks: Record<Position, Position[]> = {
      top: ['top', 'bottom', 'right', 'left'],
      bottom: ['bottom', 'top', 'right', 'left'],
      right: ['right', 'left', 'top', 'bottom'],
      left: ['left', 'right', 'top', 'bottom'],
    };
    const preferred = this.tooltipPosition;
    const position = fallbacks[preferred].find(side => fits[side]) ?? preferred;

    // Centre on the tag, but keep the tooltip inside the viewport
    // Minimum space kept between the tooltip and the viewport edge (px)
    const viewportGap = 8;
    const clamp = (value: number, size: number, max: number) =>
      Math.min(Math.max(value, viewportGap), max - size - viewportGap);
    const tagCenterX = tag.left + tag.width / 2;
    const tagCenterY = tag.top + tag.height / 2;

    let left: number;
    let top: number;

    if (position === 'top' || position === 'bottom') {
      left = clamp(tagCenterX - width / 2, width, viewportWidth);
      top = position === 'top' ? tag.top - height - space : tag.bottom;
    } else {
      left = position === 'left' ? tag.left - width - space : tag.right;
      top = clamp(tagCenterY - height / 2, height, viewportHeight);
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    tooltip.style.setProperty('--tooltip-arrow-x', `${tagCenterX - left}px`);
    tooltip.style.setProperty('--tooltip-arrow-y', `${tagCenterY - top}px`);

    if (position !== this.currentPosition) {
      this.currentPosition = position;
    }
  }

  componentWillLoad() {
    // Validate attributes and set defaults
    this.validateColor(this.color);
    this.validateSize(this.size);
    this.validateTooltipPosition(this.tooltipPosition);
  }

  componentDidLoad() {
    this.observe();
    this.checkTruncation();
  }

  connectedCallback() {
    if (this.textEl) {
      this.observe();
      this.checkTruncation();
    }
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    this.mutationObserver?.disconnect();
  }

  private observe() {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver?.disconnect();
      this.resizeObserver = new ResizeObserver(this.checkTruncation);
      this.resizeObserver.observe(this.textEl);
    }

    if (typeof MutationObserver !== 'undefined') {
      this.mutationObserver?.disconnect();
      this.mutationObserver = new MutationObserver(this.checkTruncation);
      this.mutationObserver.observe(this.el, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  }

  componentDidRender() {
    const tooltip = this.tooltipEl;
    if (!tooltip) return;

    // The popover API puts the tooltip in the top layer so containers can't clip it
    const supportsPopover = typeof tooltip.showPopover === 'function';

    if (this.tooltipOpen) {
      if (supportsPopover && !tooltip.matches(':popover-open')) {
        tooltip.showPopover();
      }
      this.positionTooltip();
    } else if (supportsPopover && tooltip.matches(':popover-open')) {
      tooltip.hidePopover();
    }
  }

  render() {
    const { color, size, isTruncated, tooltipOpen, currentPosition } = this;

    return (
      <Host>
        {/* Truncated tags need focus so keyboard users can reach the tooltip */}
        <span
          class={`gcds-tag color-${color} size-${size}${isTruncated ? ' is-truncated' : ''}`}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={isTruncated ? 0 : undefined}
          onFocus={this.handleFocus}
          onBlur={this.handleBlur}
          ref={el => (this.tagEl = el)}
        >
          <span class="gcds-tag-text" ref={el => (this.textEl = el)}>
            <slot></slot>
          </span>
        </span>

        {isTruncated && (
          <span
            class={`gcds-tag-tooltip position-${currentPosition}${tooltipOpen ? ' is-open' : ''}`}
            popover="manual"
            aria-hidden="true"
            ref={el => (this.tooltipEl = el)}
          >
            <span class="gcds-tag-tooltip-bubble">{this.fullText}</span>
          </span>
        )}
      </Host>
    );
  }
}
