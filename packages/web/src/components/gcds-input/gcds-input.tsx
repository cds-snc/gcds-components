import {
  Component,
  Element,
  Event,
  Watch,
  EventEmitter,
  State,
  Method,
  Host,
  Prop,
  h,
  Listen,
  AttachInternals,
} from '@stencil/core';
import {
  assignLanguage,
  handleValidationResult,
  inheritAttributes,
  observerConfig,
  formatHTMLErrorMessage,
  logError,
  handleErrors,
} from '../../utils/utils';
import {
  Validator,
  defaultValidator,
  ValidatorEntry,
  getValidator,
  requiredValidator,
  ValidatorOld,
} from '../../validators';
import { SuggestionOption, isSuggestionObject } from './suggestion-option';

/**
 * An input is a space to enter short-form information in response to a question or instruction.
 */
@Component({
  tag: 'gcds-input',
  styleUrl: 'gcds-input.css',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class GcdsInput {
  @Element() el: HTMLElement;

  @AttachInternals()
  internals: ElementInternals;

  private initialValue?: string;

  private shadowElement?: HTMLInputElement;

  // Array to store which native HTML errors are happening on the input
  private htmlValidationErrors = [];

  private inputTitle: string = '';
  private suggestionsArr;

  _validator: Validator<string> | ValidatorOld<string> = defaultValidator;

  /**
   * Props
   */

  /**
   * Specifies if an input element is disabled or not.
   */
  @Prop({ mutable: true }) disabled?: boolean = false;
  @Watch('disabled')
  validateDisabledInput() {
    if (this.required) {
      this.disabled = false;
    }
  }

  /**
   * Error message for an invalid input element.
   */
  @Prop({ mutable: true }) errorMessage?: string;
  @Watch('errorMessage')
  validateErrorMessage() {
    if (this.disabled) {
      this.errorMessage = '';
    } else if (!this.hasError && this.errorMessage) {
      this.hasError = true;
    } else if (this.errorMessage == '') {
      this.hasError = false;
    }
  }

  /**
   * Specifies if the label is hidden or not.
   */
  @Prop() hideLabel?: boolean = false;

  /**
   * Hint displayed below the label and above the input field.
   */
  @Prop() hint?: string;

  /**
   * Id  attribute for an input element.
   */
  @Prop() inputId!: string;

  /**
   * Name attribute for an input element.
   */
  @Prop({ reflect: true }) name!: string;

  /**
   * Form field label
   */
  @Prop() label!: string;

  /**
   * Specifies if a form field is required or not.
   */
  @Prop() required?: boolean = false;

  /**
   * Size attribute for an input element to provide a visual indication
   * of the expected text length to the user.
   */
  @Prop() size?: number;

  /**
   * Set Input types
   */
  // prettier-ignore
  @Prop() type?: 'email' | 'number' | 'password' | 'search' | 'tel' | 'text' | 'url' = 'text';

  @Prop() inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url' = null;

  /**
   * Default value for an input element.
   */
  @Prop({ mutable: true }) value?: string;

  @Watch('value')
  watchValue(val) {
    this.internals.setFormValue(val ? val : null);

    if (this.shadowElement && this.shadowElement.value !== (val ?? '')) {
      this.shadowElement.value = val ?? '';
      this.updateValidity(this.getLengthValidity());
    }
  }

  /**
   * String to have autocomplete enabled.
   */
  @Prop() autocomplete?: string;

  /**
   * If true, the input will be focused on component render
   */
  @Prop({ reflect: true }) autofocus: boolean;

  /**
   * The ID of the form that the input field belongs to.
   */
  @Prop({ reflect: true }) form?: string;

  /**
   * The maximum value that the input field can accept.
   * Only applies to number input type.
   */
  @Prop({ reflect: true }) max?: number | string;

  /**
   * The maximum number of characters that the input field can accept.
   */
  @Prop({ reflect: true }) maxlength?: number;

  /**
   * The minimum value that the input field can accept.
   * Only applies to number input type.
   */
  @Prop({ reflect: true }) min?: number | string;

  /**
   * The minimum number of characters that the input field can accept.
   */
  @Prop({ reflect: true }) minlength?: number;

  /**
   * Specifies a regular expression the form control's value should match.
   * See: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/pattern
   */
  @Prop({ reflect: true }) pattern?: string;

  /**
   * If true, the input field cannot be modified.
   */
  @Prop({ reflect: true }) readonly?: boolean;

  /**
   * A number that specifies the granularity that the value must adhere to.
   * Valid for number type.
   * See: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#step
   */
  @Prop({ reflect: true }) step?: number | 'any';

  /**
   * Read-only property of the input, returns a ValidityState object that represents the validity states this element is in.
   */
  @Prop()
  get validity() {
    return this.internals.validity;
  }

  /**
   * Array of validators
   */
  @Prop({ mutable: true }) validator: Array<
    string | ValidatorEntry | Validator<string>
  >;

  @Watch('validator')
  validateValidator() {
    this._validator = getValidator(this.validator);
  }

  /**
   * Set event to call validator
   */
  @Prop({ mutable: true }) validateOn: 'blur' | 'submit' | 'other' = 'blur';

  /**
   * Array of suggestion options. This creates a datalist element with options to represent permissible or recommended options available to choose from.
   */
  @Prop({ mutable: true }) suggestions?: string | Array<SuggestionOption>;
  @Watch('suggestions')
  validateSuggestions() {
    if (
      this.suggestions == null ||
      (typeof this.suggestions === 'string' && this.suggestions.trim() == '')
    ) {
      this.suggestionsArr = null;
      return;
    }

    let invalidObject = false;
    // Assign suggestionsArr from passed options string or array
    if (typeof this.suggestions === 'string') {
      try {
        this.suggestions = JSON.parse(this.suggestions as string);
      } catch (e) {
        logError('gcds-input', ['Invalid JSON string for suggestions']);
        this.suggestions = null;
      }
    }

    if (Array.isArray(this.suggestions)) {
      this.suggestionsArr = this.suggestions;
    } else {
      this.suggestionsArr = null;
    }

    // Validate options has type SuggestionOption, we allow an empty array to be used.
    if (this.suggestionsArr) {
      invalidObject = this.suggestionsArr.some(
        dlObject => !isSuggestionObject(dlObject),
      );
    } else {
      invalidObject = true;
    }

    // Log error if no or invalid optionsObject
    const errors = handleErrors(
      [],
      'suggestions',
      this.suggestionsArr,
      invalidObject,
    );
    if (errors.length > 0) {
      logError('gcds-input', errors);
    }
  }

  /**
   * Set additional HTML attributes not available in component properties
   */
  @State() inheritedAttributes: Object = {};

  /**
   * Specifies if the input is invalid.
   */
  @State() hasError: boolean;
  @Watch('hasError')
  validateHasError() {
    if (this.disabled) {
      this.hasError = false;
    }
  }

  /**
   * Language of rendered component
   */
  @State() lang: string;

  /**
   * Watch HTML attributes to inherit changes
   */
  @Watch('aria-invalid')
  ariaInvalidWatcher() {
    this.inheritedAttributes = inheritAttributes(this.el, this.shadowElement);
  }
  @Watch('aria-description')
  ariaDescriptiondWatcher() {
    this.inheritedAttributes = inheritAttributes(this.el, this.shadowElement);
  }

  /**
   * Events
   */

  /**
   * Emitted when the input has focus.
   */
  @Event() gcdsFocus!: EventEmitter<void>;

  /**
   * Emitted when the input loses focus.
   */
  @Event() gcdsBlur!: EventEmitter<void>;

  private onBlur = () => {
    if (this.validateOn == 'blur') {
      this.validate();
    }

    this.gcdsBlur.emit();
  };

  /**
   * Emitted when the element has received input.
   */
  @Event() gcdsInput: EventEmitter<string>;

  /**
   * Emitted when a suggestion is selected.
   */
  @Event() gcdsSuggestionSelected: EventEmitter<string>;

  /**
   * Handling input and change events on input
   */
  private handleInput = (e, customEvent) => {
    const val = e.target && e.target.value;
    this.value = val;
    this.internals.setFormValue(val ? val : null);

    if (e.type === 'change') {
      if (
        this.suggestionsArr &&
        this.suggestionsArr.some(
          (suggestion: SuggestionOption) =>
            val == (suggestion.value ?? suggestion.label),
        )
      ) {
        this.gcdsSuggestionSelected.emit(this.value);
      }
      const changeEvt = new e.constructor(e.type, e);
      this.el.dispatchEvent(changeEvt);
    } else {
      this.updateValidity();
    }

    customEvent.emit(this.value);
  };

  /**
   * Emitted when the input has changed.
   */
  @Event() gcdsChange: EventEmitter<string>;

  /**
   * Call any active validators
   */
  @Method()
  async validate() {
    handleValidationResult(
      this.el as HTMLGcdsInputElement,
      this._validator.validate(this.value),
      this.label,
      this.gcdsError,
      this.gcdsValid,
      this.lang,
    );

    // Native HTML validation
    if (
      (this.required && !this.internals.checkValidity()) ||
      !this.internals.checkValidity()
    ) {
      if (!this.internals.validity.valueMissing) {
        this.errorMessage = formatHTMLErrorMessage(
          this.htmlValidationErrors[0],
          this.lang,
          this.el,
        );
        this.inputTitle = this.errorMessage;
      }
    }
  }

  /**
   * Check the validity of gcds-input
   */
  @Method()
  public async checkValidity(): Promise<boolean> {
    return this.internals.checkValidity();
  }

  /**
   * Get validationMessage of gcds-input
   */
  @Method()
  public async getValidationMessage(): Promise<string> {
    return this.internals.validationMessage;
  }

  /**
   * Emitted when the input has a validation error.
   */
  @Event() gcdsError!: EventEmitter<object>;

  /**
   * Emitted when the input has a validation error.
   */
  @Event() gcdsValid!: EventEmitter<object>;

  @Listen('submit', { target: 'document' })
  submitListener(e) {
    if (e.target == this.el.closest('form')) {
      if (this.validateOn && this.validateOn != 'other') {
        this.validate();
      }

      if (this.hasError && this.validateOn != 'other') {
        e.preventDefault();
      }
    }
  }

  @Listen('keydown', { target: 'document' })
  keyDownListener(e) {
    if (e.target == this.el && e.key === 'Enter') {
      const formButton = document.createElement('button');
      formButton.type = 'submit';
      formButton.style.display = 'none';
      this.el.closest('form').appendChild(formButton);
      formButton.click();
      formButton.remove();
    }
  }

  /*
   * Form internal functions
   */
  formResetCallback() {
    if (this.value != this.initialValue) {
      this.internals.setFormValue(this.initialValue);
      this.value = this.initialValue;
    }
  }

  @Listen('pageshow', { target: 'window' })
  handlePageShow(event: PageTransitionEvent) {
    if (!event.persisted) {
      this.syncInputAfterHistoryNavigation();
    }
  }

  private syncInputAfterHistoryNavigation() {
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;

    if (navigation?.type !== 'back_forward') {
      return;
    }

    // History traversal can restore the native field after pageshow.
    setTimeout(() => {
      const restoredValue = this.shadowElement?.value;

      if (restoredValue != null && restoredValue !== (this.value ?? '')) {
        this.internals.setFormValue(restoredValue || null);
        this.value = restoredValue;
        this.updateValidity();
      }
    }, 0);
  }

  formStateRestoreCallback(state: string) {
    this.internals.setFormValue(state);
    this.value = state;

    // Refresh form validity before Stencil renders the restored value.
    if (this.shadowElement) {
      this.shadowElement.value = state;
      this.updateValidity();
    }
  }

  private getLengthValidity(): ValidityStateFlags | undefined {
    if (!this.value) return;

    if (this.minlength != null && this.value.length < this.minlength) {
      return { tooShort: true };
    }
    if (this.maxlength != null && this.value.length > this.maxlength) {
      return { tooLong: true };
    }
  }

  /**
   * Update gcds-input's validity using internal input
   */
  private updateValidity(override?) {
    const validity = this.shadowElement.validity;
    this.htmlValidationErrors = [];

    for (const key in validity) {
      // Do not include valid or missingValue keys
      if (validity[key] === true && key !== 'valid') {
        this.htmlValidationErrors.push(key);
      }
    }

    // Add override values to HTML errors array
    for (const key in override) {
      this.htmlValidationErrors.push(key);
    }

    const validityState = override
      ? { ...this.shadowElement.validity, ...override }
      : this.shadowElement.validity;

    let validationMessage = null;
    if (this.htmlValidationErrors.length > 0) {
      validationMessage = formatHTMLErrorMessage(
        this.htmlValidationErrors[0],
        this.lang,
        this.el,
      );
    }

    this.internals.setValidity(
      validityState,
      validationMessage,
      this.shadowElement,
    );

    // Set input title when HTML error occruring
    this.inputTitle = validationMessage;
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

  async componentWillLoad() {
    // Define lang attribute
    this.lang = assignLanguage(this.el);

    this.updateLang();

    this.validateSuggestions();
    this.validateDisabledInput();
    this.validateHasError();
    this.validateErrorMessage();

    // Assign required validator if needed
    requiredValidator(this.el, 'input', this.type);

    this.validateValidator();

    this.inheritedAttributes = inheritAttributes(this.el, this.shadowElement);

    this.internals.setFormValue(this.value ? this.value : null);
    this.initialValue = this.value ? this.value : null;
  }

  componentDidLoad() {
    this.updateValidity(this.getLengthValidity());

    // Lazy hydration can finish after the browser has fired pageshow.
    if (document.readyState === 'complete') {
      this.syncInputAfterHistoryNavigation();
    }

    // Logic to enable autofocus
    if (this.autofocus) {
      requestAnimationFrame(() => {
        this.shadowElement?.focus();
      });
    }
  }

  render() {
    const {
      disabled,
      errorMessage,
      hideLabel,
      hint,
      inputId,
      name,
      label,
      required,
      size,
      type,
      inputmode,
      value,
      hasError,
      autocomplete,
      autofocus,
      form,
      max,
      maxlength,
      min,
      minlength,
      pattern,
      readonly,
      step,
      inputTitle,
      inheritedAttributes,
      lang,
    } = this;

    // Use max-width to keep field responsive
    const style = {
      maxWidth: `calc(${size * 2}ch + 1.5rem)`,
    };

    const attrsInput = {
      disabled,
      required,
      type,
      inputmode,
      autocomplete,
      autofocus,
      form,
      max,
      maxlength,
      min,
      minlength,
      pattern,
      readonly,
      step,
      value,
      title: inputTitle,
      ...inheritedAttributes,
    };

    const attrsLabel = {
      label,
      required,
    };

    if (hint || errorMessage) {
      const hintID = hint ? `hint-${inputId} ` : '';
      const errorID = errorMessage ? `error-message-${inputId} ` : '';
      attrsInput['aria-describedby'] = `${hintID}${errorID}${
        attrsInput['aria-describedby']
          ? ` ${attrsInput['aria-describedby']}`
          : ''
      }`;
    }

    return (
      <Host>
        <div
          class={`gcds-input-wrapper ${disabled ? 'gcds-disabled' : ''} ${
            hasError ? 'gcds-error' : ''
          }`}
        >
          <gcds-label
            {...attrsLabel}
            hide-label={hideLabel}
            label-for={inputId}
            lang={lang}
          />

          {hint ? <gcds-hint hint-id={inputId}>{hint}</gcds-hint> : null}

          {errorMessage ? (
            <gcds-error-message messageId={inputId}>
              {errorMessage}
            </gcds-error-message>
          ) : null}

          <input
            {...attrsInput}
            class={hasError ? 'gcds-error' : null}
            id={inputId}
            name={name}
            onBlur={() => this.onBlur()}
            onFocus={() => this.gcdsFocus.emit()}
            onInput={e => this.handleInput(e, this.gcdsInput)}
            onChange={e => this.handleInput(e, this.gcdsChange)}
            aria-labelledby={`label-for-${inputId}`}
            aria-invalid={
              inheritedAttributes['aria-invalid'] === 'true'
                ? inheritedAttributes['aria-invalid']
                : errorMessage
                  ? 'true'
                  : 'false'
            }
            size={size}
            style={size ? style : null}
            list={
              this.suggestionsArr && this.suggestionsArr.length > 0
                ? `datalist-for-${inputId}`
                : null
            }
            part="input"
            ref={element => (this.shadowElement = element)}
          />

          {this.suggestionsArr && this.suggestionsArr.length > 0 ? (
            <datalist id={`datalist-for-${inputId}`}>
              {this.suggestionsArr.map((suggestionOption: SuggestionOption) => (
                <option
                  value={suggestionOption.value ?? suggestionOption.label}
                >
                  {suggestionOption.label}
                </option>
              ))}
            </datalist>
          ) : null}
        </div>
      </Host>
    );
  }
}
