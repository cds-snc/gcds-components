import {
  Component,
  Host,
  Element,
  AttachInternals,
  Prop,
  State,
  Event,
  EventEmitter,
  Watch,
  Method,
  Listen,
  h,
} from '@stencil/core';
import {
  assignLanguage,
  observerConfig,
  isValidDate,
  logError,
  handleValidationResult,
} from '../../utils/utils';
import {
  Validator,
  defaultValidator,
  ValidatorEntry,
  getValidator,
  requiredValidator,
} from '../../validators';
import i18n from './i18n/i18n';
import { getDateInputError } from '../../validators/input-validators/input-validators';

/**
 * A date input is a space to enter a known date.
 */
@Component({
  tag: 'gcds-date-input',
  styleUrl: 'gcds-date-input.css',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class GcdsDateInput {
  @Element() el: HTMLElement;

  @AttachInternals()
  internals: ElementInternals;

  private initialValue?: string;

  private fieldset?: HTMLFieldSetElement;
  private yearInput?: HTMLGcdsInputElement;
  private monthInput?: HTMLGcdsSelectElement | HTMLGcdsInputElement;
  private dayInput?: HTMLGcdsInputElement;

  // Array to store which native HTML errors are happening on the input
  private htmlValidationErrors = [];

  _validator: Validator<string> = defaultValidator;

  /**
   * Name attribute for the date input.
   */
  @Prop({ reflect: true }) name!: string;
  @Watch('name')
  validateName() {
    if (!this.name) {
      this.errors.push('name');
    } else if (this.errors.includes('name')) {
      this.errors.splice(this.errors.indexOf('name'), 1);
    }
  }

  /**
   * Fieldset legend
   */
  @Prop() legend!: string;
  @Watch('legend')
  validateLegend() {
    if (!this.legend) {
      this.errors.push('legend');
    } else if (this.errors.includes('legend')) {
      this.errors.splice(this.errors.indexOf('legend'), 1);
    }
  }

  /**
   * Set this property to full to show month, day, and year form elements. Set it to compact to show only the month and year form elements.  Set it to `iso` to use numeric month input and `YYYY-MM-DD` entry order.
   */
  @Prop() format!: 'full' | 'compact' | 'iso';
  @Watch('format')
  validateFormat() {
    if (
      !this.format ||
      (this.format !== 'full' &&
        this.format !== 'compact' &&
        this.format !== 'iso')
    ) {
      this.errors.push('format');
    } else if (this.errors.includes('format')) {
      this.errors.splice(this.errors.indexOf('format'), 1);
    }
  }

  /**
   * Combined date value from the two/three form elements. Format: YYYY-MM-DD or YYYY-MM
   */
  @Prop({ mutable: true }) value?: string;
  @Watch('value')
  watchValue() {
    if (this.value) {
      this.splitFormValue();
      this.internals.setFormValue(this.value);
    } else {
      this.yearValue = '';
      this.monthValue = '';
      this.dayValue = '';
      this.internals.setFormValue(null);
    }
    this.updateValidity();
  }

  /**
   * Specifies if a form field is required or not.
   */
  @Prop() required?: boolean = false;

  /**
   * Hint displayed below the legend and above form fields.
   */
  @Prop() hint?: string;

  /**
   * Error message displayed below the legend and above form fields.
   */
  @Prop({ mutable: true }) errorMessage?: string;

  /**
   * Specifies if the date input is disabled or not.
   */
  @Prop({ mutable: true }) disabled?: boolean = false;

  /**
   * String to have autocomplete enabled.
   */
  @Prop() autocomplete?: 'cc-exp' | 'bday' | 'off' | 'on';

  /**
   * If true, the date-input will be focused on component render
   */
  @Prop({ reflect: true }) autofocus: boolean;

  /**
   * The maximum date that the date-input field can accept.
   * Format: YYYY-MM-DD or YYYY-MM
   */
  @Prop({ reflect: true }) max?: string;

  /**
   * The minimum date that the date-input field can accept.
   * Format: YYYY-MM-DD or YYYY-MM
   */
  @Prop({ reflect: true }) min?: string;

  /**
   * Visually hide the legend
   */
  @Prop({ reflect: true }) hideLegend?: boolean;

  /**
   * The ID of the form that the date-input field belongs to.
   */
  @Prop({ reflect: true }) form?: string;

  /**
   * Read-only property of the date-input, returns a ValidityState object that represents the validity states this element is in.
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
   * States
   */

  /**
   * State to track individual month value
   */
  @State() monthValue: string = '';

  /**
   * State to track individual month value
   */
  @State() dayValue: string = '';

  /**
   * State to track individual month value
   */
  @State() yearValue: string = '';

  /**
   * Specifies if the date input is invalid.
   */
  @State() hasError: object = {
    day: false,
    month: false,
    year: false,
  };

  /**
   * State to track validation on properties
   * Contains a list of properties that have an error associated with them
   */
  @State() errors: Array<string> = [];

  /**
   * Language of rendered date input
   */
  @State() lang: string;

  /**
   * Events
   */

  /**
   * Emitted when a date-input has focus.
   */
  @Event() gcdsFocus!: EventEmitter<void>;

  /**
   * Emitted when a date-input loses focus.
   */
  @Event() gcdsBlur!: EventEmitter<void>;

  private onBlur = () => {
    if (this.validateOn == 'blur') {
      this.validate();
    }
  };

  /**
   * Emitted when the date-input has received input. Contains the new value in the event detail.
   */
  @Event() gcdsInput: EventEmitter<string>;

  /**
   * Emitted when a date-input has changed. Contains the new value in the event detail.
   */
  @Event() gcdsChange: EventEmitter<string>;

  /**
   * Emitted when a date-input has a validation error.
   */
  @Event() gcdsError!: EventEmitter<object>;

  /**
   * Emitted when a date-input has validated.
   */
  @Event() gcdsValid!: EventEmitter<object>;

  /**
   * Call any active validators
   */
  @Method()
  async validate() {
    const format = this.format;
    const value = format === 'full' || format === 'iso'
      ? `${this.yearValue}-${this.monthValue}-${this.dayValue}`
      : `${this.yearValue}-${this.monthValue}`;

    this.hasError = handleValidationResult(
      this.el as HTMLGcdsDateInputElement,

      this._validator.validate(value, { params: { format } }),
      this.legend,
      this.gcdsError,
      this.gcdsValid,
      this.lang,
      { day: false, month: false, year: false },
    );

    // Don't use the valueMissing and badInput errors here since they are handled by the validator above
    if (!this.internals.checkValidity() && !this.internals.validity?.valueMissing && !this.internals.validity?.badInput) {
      this.errorMessage = this.htmlValidationErrors[0]?.errorMessage;
      this.hasError = {
        ...this.hasError,
        ...this.htmlValidationErrors[0]?.hasError,
      }
    }
  }

  /**
   * Check the validity of gcds-date-input
   */
  @Method()
  public async checkValidity(): Promise<boolean> {
    return this.internals.checkValidity();
  }

  /**
   * Get validationMessage of gcds-date-input
   */
  @Method()
  public async getValidationMessage(): Promise<string> {
    return this.internals.validationMessage;
  }

  /*
   * Event listeners
   */

  @Listen('submit', { target: 'document' })
  async submitListener(e) {
    if (e.target == this.el.closest('form')) {
      if (this.validateOn && this.validateOn != 'other') {
        this.validate();
      }

      for (const key in this.hasError) {
        if (this.hasError[key] && this.validateOn != 'other') {
          e.preventDefault();
        }
      }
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

  formStateRestoreCallback(state) {
    this.internals.setFormValue(state);
    this.value = state;
  }

  /*
   * Combine validity states of internal form elements and validate
   * Returns combined ValidityState, array of elements with errors and error message
   */
  private checkAndValidateValidity() {
    // Order elements based on format and language
    let elements = [this.monthInput, this.yearInput];
    if (this.format === 'full') {
      this.lang === 'en' ? elements.splice(1, 0, this.dayInput) : elements.unshift(this.dayInput);
    } else if (this.format === 'iso') {
      elements = [this.yearInput, this.monthInput, this.dayInput];
    }

    this.htmlValidationErrors = [];
    let valid = true;
    let valueMissing = false;
    let badInput = false;
    let rangeUnderflow = false;
    let rangeOverflow = false;
    let formError = [];
    let errorMessage = null;

    // Check if required or some value has been entered
    if (this.required || this.value != null) {
      elements.forEach(el => {
        // valueMissing validation
        if (el.value === '' || el.value == null) {
          valueMissing = true;
          valid = false;
          formError.push(el);
        }
      });
      errorMessage = getDateInputError({
        day: this.dayInput?.value,
        month: this.monthInput?.value,
        year: this.yearInput?.value
      }, this.format).reason[this.lang];
    }

    // Check if any field has bad input
    if (this.required && !valueMissing) {
      const badInputError = getDateInputError({
        day: this.dayInput?.value,
        month: this.monthInput?.value,
        year: this.yearInput?.value
      }, this.format);

      if (badInputError.reason.en != '') {
        badInput = true;
        errorMessage = badInputError.reason[this.lang];
        formError = elements;
        this.htmlValidationErrors.push({
          error: 'badInput',
          hasError: badInputError.errors,
          errorMessage
        });
      }
    }

    // Only check min if all values are present and valid
    if (this.value != null && this.min && !valueMissing && !badInput) {
      const setDate = new Date(this.value);
      const minDate = new Date(this.min);

      if (setDate < minDate) {
        valid = false;
        rangeUnderflow = true;
        formError = elements;
        errorMessage = i18n[this.lang].rangeUnderflow.replace('{{min}}', this.min);
        this.htmlValidationErrors.push({
          error: 'rangeUnderflow',
          hasError: { day: true, month: true, year: true },
          errorMessage
        });
      }
    }

    // Only check max if all values are present, valid and no min error
    if (this.value != null && this.max && !valueMissing && !badInput && !rangeUnderflow) {
      const setDate = new Date(this.value);
      const maxDate = new Date(this.max);

      if (setDate > maxDate) {
        valid = false;
        rangeOverflow = true;
        errorMessage = i18n[this.lang].rangeOverflow.replace('{{max}}', this.max);
        this.htmlValidationErrors.push({
          error: 'rangeOverflow',
          hasError: { day: true, month: true, year: true },
          errorMessage
        });
        formError = elements;
      }
    }


    const validity: ValidityState = {
      valueMissing,
      typeMismatch: false,
      patternMismatch: false,
      tooLong: false,
      tooShort: false,
      rangeUnderflow,
      rangeOverflow,
      stepMismatch: false,
      badInput,
      customError: false,
      valid,
    };

    return {
      validity,
      formError,
      errorMessage
    }
  }

  /**
   * Update gcds-date-input's validity using internal form elements
   */
  private updateValidity() {
    if (
      ((this.format === 'full' || this.format === 'iso') &&
        (!this.yearInput || !this.monthInput || !this.dayInput)) ||
      (this.format === 'compact' && (!this.yearInput || !this.monthInput))
    )
      return;
    const { validity, formError, errorMessage } = this.checkAndValidateValidity();

    let validationMessage = null;
    if (validity?.valueMissing || validity?.badInput || validity?.rangeUnderflow || validity?.rangeOverflow) {
      validationMessage = errorMessage;
    }

    this.internals.setValidity(validity, validationMessage, formError[0]);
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

  /*
   * Block non-numeric keys in year and day inputs
   * This replicates how a number input would function
   */
  private blockInvalidKeys = (ev: KeyboardEvent) => {
    const allowed = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'Tab',
      'Home',
      'End',
    ];

    if (allowed.includes(ev.key)) return;

    if (!/^\d$/.test(ev.key)) {
      ev.preventDefault();
    }
  };

  /*
   * Handle input event to update state
   */
  private handleInput = (e, type : 'year' | 'month' | 'day') => {
    const val = e.target && e.target.value;

    if (type === 'year') {
      this.yearValue = val;
    } else if (type === 'month') {
      this.monthValue = val;
    } else if (type === 'day') {
      this.dayValue = val;
    }

    this.setValue();

    if (e.type === 'change') {
      const changeEvt = new e.constructor(e.type, e);
      this.el.dispatchEvent(changeEvt);
    }
  };

  /**
   * Logic to combine all input values together based on format
   */
  private setValue() {
    const { format } = this;
    let { yearValue, monthValue, dayValue } = this;

    // Sanitizes a numeric date value, optionally normalizing to two digits with padding
    const sanitizeValue = (value: string, pad = true): string => {
      if (!value || value === '0') return value;

      let sanitizedValue = value.replace(/[eE-]/g, '');
      // Normalize to two digits if possible, e.g. '3' -> '03'
      if (pad) sanitizedValue = String(parseInt(sanitizedValue, 10)).padStart(2, '0');
      return sanitizedValue;
    };

    dayValue = sanitizeValue(dayValue);
    this.dayValue = dayValue;
    if (format === 'iso') {
      monthValue = sanitizeValue(monthValue);
      this.monthValue = monthValue;
    }
    yearValue = sanitizeValue(yearValue, false);
    this.yearValue = yearValue;

    if (format === 'full' || format === 'iso') {
      this.value = `${yearValue}-${monthValue}-${dayValue}`;
    } else if (format === 'compact') {
      this.value = `${yearValue}-${monthValue}`;
    }

    this.internals.setFormValue(this.value);
    this.updateValidity();

    return true;
  }

  /**
   * Split value into parts depending on format
   */
  private splitFormValue() {
    if (this.format === 'compact') {
      const splitValue = this.value.split('-');
      this.yearValue = splitValue[0];
      this.monthValue = splitValue[1];
    } else {
      const splitValue = this.value.split('-');
      this.yearValue = splitValue[0];
      this.monthValue = splitValue[1];
      this.dayValue = splitValue[2];
    }
  }

  private validateRequiredProps() {
    this.validateName();
    this.validateLegend();
    this.validateFormat();

    if (
      this.errors.includes('name') ||
      this.errors.includes('legend') ||
      this.errors.includes('format')
    ) {
      return false;
    }
    return true;
  }

  async componentWillLoad() {
    // Define lang attribute
    this.lang = assignLanguage(this.el);

    this.updateLang();

    // Assign required validator if needed
    requiredValidator(this.el, 'date-input');

    this.validateValidator();

    const valid = this.validateRequiredProps();

    if (!valid) {
      logError('gcds-date-input', this.errors);
    }

    this.watchValue();

    if (this.value && isValidDate(this.value)) {
      this.splitFormValue();
      this.setValue();

      this.initialValue = this.value;
    }
  }

  async componentDidLoad() {
    this.updateValidity();

    // Logic to enable autofocus
    if (this.autofocus) {
      requestAnimationFrame(() => {
        this.fieldset?.focus();
      });
    }
  }

  render() {
    const {
      legend,
      name,
      format,
      required,
      hint,
      errorMessage,
      disabled,
      lang,
      hasError,
      autocomplete,
      form,
      hideLegend,
    } = this;

    const requiredAttr = {};

    if (required) {
      requiredAttr['aria-required'] = 'true';
    }

    const fieldsetAttrs = {
      'tabindex': '-1',
      'aria-labelledby': 'date-input-legend',
    };

    if (hint) {
      const hintID = this.hint ? `date-input-hint ` : '';
      fieldsetAttrs['aria-labelledby'] =
        `${fieldsetAttrs['aria-labelledby']} ${hintID}`.trim();
    }

    // Array of months 01 - 12
    const options = this.format !== 'iso' ? Array.from({ length: 12 }, (_, i) =>
      i + 1 < 10 ? `0${i + 1}` : `${i + 1}`,
    ) : null;

    let autocompleteToUse = autocomplete
    if ((autocomplete != null && autocomplete !== 'off' && autocomplete !== 'on' && autocomplete !== 'bday' && autocomplete !== 'cc-exp') // don't allow unspecified values
      || (autocomplete === 'cc-exp' && format !== 'compact')) // don't allow cc-exp if format is not compact
     {
      console.error('Invalid autocomplete set for date')
      autocompleteToUse = undefined
    }

    const autocompleteDay = autocompleteToUse && autocompleteToUse !== 'off' && autocompleteToUse !== 'on' ? `${autocompleteToUse}-day` : autocompleteToUse
    const autocompleteMonth = autocompleteToUse && autocompleteToUse !== 'off' && autocompleteToUse !== 'on' ? `${autocompleteToUse}-month` : autocompleteToUse
    const autocompleteYear = autocompleteToUse && autocompleteToUse !== 'off' && autocompleteToUse !== 'on' ? `${autocompleteToUse}-year` : autocompleteToUse

    const month = this.format !== 'iso' ? (
      <gcds-select
        label={i18n[lang].month}
        selectId="month"
        name="month"
        defaultValue={i18n[lang].selectmonth}
        autocomplete={autocompleteMonth}
        disabled={disabled}
        onInput={e => this.handleInput(e, 'month')}
        onChange={e => this.handleInput(e, 'month')}
        value={this.monthValue}
        class={`gcds-date-input__month ${hasError['month'] ? 'gcds-date-input--error' : ''}`}
        {...requiredAttr}
        aria-invalid={hasError['month'].toString()}
        aria-description={hasError['month'] && errorMessage}
        form={form}
        ref={el => (this.monthInput = el as HTMLGcdsSelectElement)}
      >
        {options!.map(option => (
          <option key={option} value={option}>
            {i18n[lang]['months'][option]}
          </option>
        ))}
      </gcds-select>
    ) : (
      <gcds-input
        name="month"
        label={i18n[lang].month}
        inputId="month"
        type="text"
        inputmode="numeric"
        size={2}
        autocomplete={autocompleteMonth}
        disabled={disabled}
        value={this.monthValue}
        onInput={e => this.handleInput(e, 'month')}
        onChange={e => this.handleInput(e, 'month')}
        onKeyDown={this.blockInvalidKeys}
        class={`gcds-date-input__month ${hasError['month'] ? 'gcds-date-input--error' : ''}`}
        validate-on='other'
        {...requiredAttr}
        aria-invalid={hasError['month'].toString()}
        aria-description={hasError['month'] && errorMessage}
        form={form}
        ref={el => (this.monthInput = el as HTMLGcdsInputElement)}
      ></gcds-input>
    );

    const year = (
      <gcds-input
        name="year"
        label={i18n[lang].year}
        inputId="year"
        type="text"
        inputmode="numeric"
        size={4}
        autocomplete={autocompleteYear}
        disabled={disabled}
        value={this.yearValue}
        onInput={e => this.handleInput(e, 'year')}
        onChange={e => this.handleInput(e, 'year')}
        onKeyDown={this.blockInvalidKeys}
        class={`gcds-date-input__year ${hasError['year'] ? 'gcds-date-input--error' : ''}`}
        validate-on='other'
        {...requiredAttr}
        aria-invalid={hasError['year'].toString()}
        aria-description={hasError['year'] && errorMessage}
        form={form}
        ref={el => (this.yearInput = el as HTMLGcdsInputElement)}
      ></gcds-input>
    );

    const day = (
      <gcds-input
        name="day"
        label={i18n[lang].day}
        inputId="day"
        type="text"
        inputmode="numeric"
        size={2}
        autocomplete={autocompleteDay}
        disabled={disabled}
        value={this.dayValue}
        onInput={e => this.handleInput(e, 'day')}
        onChange={e => this.handleInput(e, 'day')}
        onKeyDown={this.blockInvalidKeys}
        validate-on='other'
        class={`gcds-date-input__day ${hasError['day'] ? 'gcds-date-input--error' : ''}`}
        {...requiredAttr}
        aria-invalid={hasError['day'].toString()}
        aria-description={hasError['day'] && errorMessage}
        form={form}
        ref={el => (this.dayInput = el as HTMLGcdsInputElement)}
      ></gcds-input>
    );

    let formatArray: any[];

    if (format === 'iso') {
      formatArray = [year, month, day];
    } else if (format === 'compact') {
      formatArray = [month, year];
    } else if (format === 'full') {
      formatArray = lang === 'en' ? [month, day, year] : [day, month, year];
    }

    return (
      <Host name={name} onBlur={() => this.onBlur()}>
        {this.validateRequiredProps() && (
          <fieldset
            class="gcds-date-input__fieldset"
            {...fieldsetAttrs}
            ref={el => (this.fieldset = el as HTMLFieldSetElement)}
          >
            <legend
              id="date-input-legend"
              class={`${hideLegend ? 'legend--hidden' : ''}`}
            >
              {legend}
              {required ? (
                <span class="legend__required">{i18n[lang].required}</span>
              ) : null}
            </legend>
            {hint ? (
              <gcds-hint id="date-input-hint" hint-id="date-input">
                {hint}
              </gcds-hint>
            ) : null}
            {errorMessage ? (
              <div>
                <gcds-error-message
                  id="date-input-error"
                  messageId="date-input"
                >
                  {errorMessage}
                </gcds-error-message>
              </div>
            ) : null}
            { formatArray }
          </fieldset>
        )}
      </Host>
    );
  }
}
