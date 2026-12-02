import { Component, Element, Host, Prop, State, h } from '@stencil/core';
import { assignLanguage, observerConfig, logError } from '../../utils/utils';
import i18n from './i18n/i18n';

/**
 * The notice is a short, prominent message that’s part of the page content.
 *
 * @slot default - Slot for the main content of the notice.
 */
@Component({
  tag: 'gcds-notice',
  styleUrl: 'gcds-notice.css',
  shadow: true,
})
export class GcdsNotice {
  @Element() el: HTMLElement;

  /**
   * Props
   */

  /**
   * The notice role property specifies the style of notice to be displayed.
   */
  @Prop() noticeRole!: 'danger' | 'info' | 'success' | 'warning';

  /**
   * Set the notice title.
   */
  @Prop() noticeTitle!: string;

  /**
   * The notice title tag property specifies the HTML heading element for the title.
   * This property does not modify the font size. It is used to assign the heading level
   * in order to maintain heading hierarchy and accessibility for assistive technologies.
   */
  @Prop() noticeTitleTag!: 'h2' | 'h3' | 'h4' | 'h5';

  /**
   * States
   */

  /**
   * Language of rendered component
   */
  @State() lang: string;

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

  private getValidationErrors(): string[] {
    const errors: string[] = [];
    if (!this.noticeTitle) errors.push('noticeTitle');
    if (!this.noticeRole) errors.push('noticeRole');
    if (!['h2', 'h3', 'h4', 'h5'].includes(this.noticeTitleTag)) {
      errors.push('noticeTitleTag');
    }
    if (!this.el.innerHTML.trim()) errors.push('children');
    return errors;
  }

  async componentWillLoad() {
    // Define lang attribute
    this.lang = assignLanguage(this.el);

    this.updateLang();

    const errors = this.getValidationErrors();

    if (errors.length) {
      logError('gcds-notice', errors);
    }
  }

  render() {
    const { noticeRole, noticeTitle, noticeTitleTag } = this;

    const iconRoles: {
      [key in 'danger' | 'info' | 'success' | 'warning']:
      | 'exclamation-circle'
      | 'info-circle'
      | 'checkmark-circle'
      | 'warning-triangle';
    } = {
      danger: 'exclamation-circle',
      info: 'info-circle',
      success: 'checkmark-circle',
      warning: 'warning-triangle',
    };

    return (
      <Host>
        {this.getValidationErrors().length === 0 && (
          <section class={`gcds-notice notice--role-${noticeRole}`}>
            <gcds-icon
              class="notice__icon"
              size="h4"
              name={
                iconRoles[noticeRole] as
                | 'exclamation-circle'
                | 'info-circle'
                | 'checkmark-circle'
                | 'warning-triangle'
              }
            />
            <div>
              <gcds-heading
                tag={noticeTitleTag}
                margin-top="0"
                margin-bottom="100"
                class="notice__heading"
              >
                <gcds-sr-only tag="span">{i18n[this.lang][noticeRole]}</gcds-sr-only>
                {noticeTitle}
              </gcds-heading>
              <slot></slot>
            </div>
          </section>
        )}
      </Host>
    );
  }
}
