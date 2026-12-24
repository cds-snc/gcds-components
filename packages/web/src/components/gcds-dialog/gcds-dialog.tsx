import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Listen,
  Method,
  Prop,
  State,
  Watch,
  h,
} from '@stencil/core';
import { assignLanguage, observerConfig, logError } from '../../utils/utils';
import i18n from './i18n/i18n';

let dialogCount = 0;
let pageOverflow: string | null = null;

/**
 * The modal dialog is a window that appears over page content and limits interaction to the dialog until it's closed.
 * Add `data-gcds-open` with the dialog's `id` to any element to open it, and `data-gcds-close` to any element inside to close it.
 *
 * @slot body - Slot for the main message or task of the dialog.
 * @slot footer - Slot for the dialog actions, such as confirm or cancel buttons. Place the primary action last.
 */
@Component({
  tag: 'gcds-dialog',
  styleUrl: 'gcds-dialog.css',
  shadow: true,
})
export class GcdsDialog {
  @Element() el: HTMLElement;

  private dialogEl?: HTMLDialogElement;
  private headerEl?: HTMLElement;
  private bodyEl?: HTMLElement;
  private footerEl?: HTMLElement;
  private resizeObserver?: ResizeObserver;
  private observedEl?: HTMLElement;
  private previousFocus?: HTMLElement | null;
  private opener?: HTMLElement | null;
  private isShown = false;
  private closeValue: string | null = null;
  private headingId = `gcds-dialog-title-${++dialogCount}`;

  /**
   * Props
   */

  /**
   * Controls the visibility of the dialog. Adding the attribute opens the dialog, removing it closes it.
   */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;
  @Watch('open')
  openChanged(newValue: boolean) {
    if (newValue) {
      this.showDialog();
    } else {
      this.hideDialog();
    }
  }

  /**
   * The dialog title, it's also the accessible name of the dialog.
   */
  @Prop() dialogTitle!: string;
  @Watch('dialogTitle')
  validateDialogTitle() {
    if (!this.dialogTitle || this.dialogTitle.trim() === '') {
      if (!this.errors.includes('dialogTitle')) this.errors.push('dialogTitle');
    } else if (this.errors.includes('dialogTitle')) {
      this.errors.splice(this.errors.indexOf('dialogTitle'), 1);
    }
  }

  /**
   * Sets the maximum width of the dialog on larger screens, and of the centered and sheet layouts on phones in landscape.
   */
  @Prop({ mutable: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @Watch('size')
  validateSize(newValue: string) {
    if (!['sm', 'md', 'lg'].includes(newValue)) {
      this.size = 'md';
    }
  }

  /**
   * Sets the layout on small screens and phones in landscape. Has no effect on larger screens.
   * - centered: a box in the middle of the screen
   * - sheet: attached to the bottom of the screen
   * - full: covers the whole screen
   */
  @Prop({ mutable: true }) layout: 'centered' | 'sheet' | 'full' = 'centered';
  @Watch('layout')
  validateLayout(newValue: string) {
    if (!['centered', 'sheet', 'full'].includes(newValue)) {
      this.layout = 'centered';
    }
  }

  /**
   * States
   */

  /**
   * State to track validation on properties
   */
  @State() errors: Array<string> = [];

  /**
   * Whether the dialog content overflows and scrolls.
   */
  @State() isScrollable: boolean = false;

  /**
   * Whether content has been passed to the footer slot.
   */
  @State() hasFooter: boolean = false;

  /**
   * Language of rendered component
   */
  @State() lang: string;

  /**
   * Events
   */

  /**
   * Emitted when the dialog opens.
   */
  @Event() gcdsOpen!: EventEmitter<void>;

  /**
   * Emitted before the dialog closes from the close button or Escape.
   * Use `preventDefault()` to keep it open.
   */
  @Event({ cancelable: true }) gcdsCancel!: EventEmitter<void>;

  /**
   * Emitted after the dialog closes.
   * `detail` is the `data-gcds-close` value, or `null`.
   */
  @Event() gcdsClose!: EventEmitter<string | null>;

  /**
   * Methods
   */

  /**
   * Open the dialog.
   */
  @Method()
  async openDialog() {
    this.open = true;
  }

  /**
   * Close the dialog. Focus returns to the element that opened it.
   */
  @Method()
  async closeDialog() {
    this.open = false;
  }

  /*
   * Observe lang attribute change
   */
  updateLang() {
    const observer = new MutationObserver(mutations => {
      if (mutations[0].oldValue != this.el.lang) {
        this.lang = this.el.lang;
      }
    });
    observer.observe(this.el, observerConfig);
  }

  private showDialog() {
    const dialog = this.dialogEl;

    if (!dialog || dialog.open) return;

    this.previousFocus = this.opener || this.getDeepActiveElement();
    this.opener = null;

    dialog.showModal();
    this.isShown = true;
    this.closeValue = null;

    this.lockScroll(true);
    this.checkScrollable();
    this.gcdsOpen.emit();
  }

  private hideDialog() {
    const dialog = this.dialogEl;

    if (!dialog) return;

    if (dialog.open) {
      dialog.close();
    }

    this.lockScroll(false);
    this.restoreFocus();

    if (this.isShown) {
      this.isShown = false;
      const value = this.closeValue;
      this.closeValue = null;
      this.gcdsClose.emit(value);
    }
  }

  /**
   * Run when user dismisses the dialog (close button or Escape).
   * Emits a cancelable gcdsCancel event.
   */
  private requestCancel() {
    const event = this.gcdsCancel.emit();

    if (!event.defaultPrevented) {
      this.open = false;
    }
  }

  /**
   * Close the dialog when element with data-gcds-close is clicked
   */
  @Listen('click')
  handleCloseAction(e: MouseEvent) {
    const trigger = e
      .composedPath()
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement && node.hasAttribute('data-gcds-close'),
      );

    if (!trigger || trigger.closest('gcds-dialog') !== this.el) return;

    this.closeValue = trigger.getAttribute('data-gcds-close');
    this.open = false;
  }

  /**
   * Open the dialog when element with data-gcds-open="dialog-id" is clicked
   */
  @Listen('click', { target: 'document' })
  handleOpenAction(e: MouseEvent) {
    if (e.defaultPrevented || this.open || !this.el.id) return;

    const path = e
      .composedPath()
      .filter((node): node is HTMLElement => node instanceof HTMLElement);
    const trigger = path.find(
      node => node.getAttribute('data-gcds-open') === this.el.id,
    );

    if (!trigger) return;

    const target =
      path.find(node => node.matches('button, a[href], input, [tabindex]')) ||
      trigger;
    this.opener = target.getClientRects().length ? target : null;
    this.open = true;
  }

  private restoreFocus() {
    const target = this.previousFocus;
    this.previousFocus = null;

    if (target && target.isConnected && typeof target.focus === 'function') {
      target.focus();
    }
  }

  private getDeepActiveElement(): HTMLElement | null {
    let active = document.activeElement as HTMLElement | null;

    while (active && active.shadowRoot && active.shadowRoot.activeElement) {
      active = active.shadowRoot.activeElement as HTMLElement;
    }

    return active;
  }

  private lockScroll(lock: boolean) {
    const root = document.documentElement;

    if (lock) {
      if (pageOverflow === null) pageOverflow = root.style.overflow;
      root.style.setProperty('overflow', 'hidden');
    } else if (
      pageOverflow !== null &&
      !Array.from(
        document.querySelectorAll<HTMLGcdsDialogElement>('gcds-dialog'),
      ).some(dialog => dialog !== this.el && dialog.open)
    ) {
      if (pageOverflow) {
        root.style.setProperty('overflow', pageOverflow);
      } else {
        root.style.removeProperty('overflow');
      }
      pageOverflow = null;
    }
  }

  private checkScrollable = () => {
    const dialog = this.dialogEl;

    if (!dialog) return;

    this.isScrollable = dialog.scrollHeight > dialog.clientHeight;

    // Keep focused elements from scrolling under sticky header + footer
    const height = (el?: HTMLElement) =>
      el && getComputedStyle(el).position === 'sticky' ? el.offsetHeight : 0;
    dialog.style.scrollPaddingTop = `${height(this.headerEl)}px`;
    dialog.style.scrollPaddingBottom = `${height(this.footerEl)}px`;
  };

  private hasSlot(name: string) {
    return Array.from(this.el.children).some(
      child => child.getAttribute('slot') === name,
    );
  }

  private checkFooter = () => {
    this.hasFooter = this.hasSlot('footer');
  };

  private validateRequiredProps() {
    this.validateDialogTitle();

    return !this.errors.includes('dialogTitle');
  }

  private handleCancel = (e: Event) => {
    e.preventDefault();
    this.requestCancel();
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return;

    const closest = e
      .composedPath()
      .find(
        node => node instanceof HTMLElement && node.tagName === 'GCDS-DIALOG',
      );

    if (closest !== this.el) return;

    e.preventDefault();
    this.requestCancel();
  };

  private handleNativeClose = () => {
    if (this.open) {
      this.open = false;
    }
  };

  async componentWillLoad() {
    // Define lang attribute
    this.lang = assignLanguage(this.el);

    this.updateLang();

    const valid = this.validateRequiredProps();
    this.validateSize(this.size);
    this.validateLayout(this.layout);
    this.checkFooter();

    if (!valid) {
      logError('gcds-dialog', this.errors);
    }
  }

  componentDidRender() {
    const dialog = this.dialogEl;

    if (!dialog || dialog === this.observedEl) return;

    this.resizeObserver?.disconnect();
    this.observedEl = dialog;

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(this.checkScrollable);
      [dialog, this.headerEl, this.bodyEl, this.footerEl].forEach(el =>
        this.resizeObserver.observe(el),
      );
    }

    if (this.open) {
      this.showDialog();
    }
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    if (this.open) {
      this.lockScroll(false);
    }
  }

  render() {
    const { dialogTitle, headingId, isScrollable, lang, layout, size } = this;

    return (
      <Host>
        {this.validateRequiredProps() && (
          <dialog
            class={`gcds-dialog dialog--${size} dialog--layout-${layout}`}
            aria-labelledby={headingId}
            ref={el => (this.dialogEl = el as HTMLDialogElement)}
            onCancel={this.handleCancel}
            onClose={this.handleNativeClose}
            onKeyDown={this.handleKeyDown}
          >
            <div
              class="dialog__header"
              ref={el => (this.headerEl = el as HTMLElement)}
            >
              <gcds-heading
                id={headingId}
                class="dialog__heading"
                tag="h2"
                marginTop="0"
                marginBottom="0"
                characterLimit={false}
              >
                {dialogTitle}
              </gcds-heading>
              <button
                type="button"
                class="dialog__close"
                aria-label={i18n[lang].closeBtn}
                onClick={() => this.requestCancel()}
              >
                <gcds-icon name="close" size="h5" />
              </button>
            </div>

            <div
              class="dialog__body"
              ref={el => (this.bodyEl = el as HTMLElement)}
            >
              <slot name="body" onSlotchange={this.checkScrollable}></slot>
            </div>

            <div
              class={`dialog__footer${isScrollable ? ' dialog__footer--shadow' : ''}`}
              hidden={!this.hasFooter}
              ref={el => (this.footerEl = el as HTMLElement)}
            >
              <slot name="footer" onSlotchange={this.checkFooter}></slot>
            </div>
          </dialog>
        )}
      </Host>
    );
  }
}
