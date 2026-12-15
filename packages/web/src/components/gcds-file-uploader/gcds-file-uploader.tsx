import {
  Component,
  Element,
  Event as StencilEvent,
  EventEmitter,
  Prop,
  Watch,
  State,
  Method,
  Host,
  h,
  Listen,
  AttachInternals,
} from '@stencil/core';
import {
  assignLanguage,
  handleValidationResult,
  inheritAttributes,
  observerConfig
} from '../../utils/utils';
import {
  Validator,
  defaultValidator,
  ValidatorEntry,
  getValidator,
  requiredValidator,
} from '../../validators';
import i18n from './i18n/i18n';

/**
 * A file uploader is a space to select and add supporting documentation.
 */
@Component({
  tag: 'gcds-file-uploader',
  styleUrl: 'gcds-file-uploader.css',
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class GcdsFileUploader {
  @Element() el: HTMLElement;

  @AttachInternals()
  internals: ElementInternals;

  private shadowElement?: HTMLInputElement;
  private uploadedFiles: HTMLButtonElement[] = [];

  private inputTitle: string = '';

  _validator: Validator<unknown> = defaultValidator;

  /**
   * Props
   */

  /**
   * Id attribute for a file uploader element.
   */
  @Prop({ reflect: true, mutable: true }) uploaderId!: string;

  /**
   * Name attribute for file input element.
   */
  @Prop({ reflect: true }) name!: string;

  /**
   * Form field label.
   */
  @Prop({ reflect: true, mutable: false }) label!: string;

  /**
   * Specifies if the label is hidden or not.
   */
  @Prop() hideLabel?: boolean = false;

  /**
   * Specifies if a form field is required or not.
   */
  @Prop({ reflect: true, mutable: false }) required: boolean = false;

  /**
   * Specifies if a file uploader element is disabled or not.
   */
  @Prop({ reflect: true, mutable: true }) disabled: boolean = false;

  @Watch('disabled')
  validateDisabledSelect() {
    if (this.required) {
      this.disabled = false;
    }
  }

  /**
   * Value for a file uploader element.
   */
  @Prop({ reflect: true, mutable: true }) value: string[] = [];

  /**
   * Defines the file types the file uploader accepts.
   */
  @Prop({ reflect: true, mutable: false }) accept: string;

  /**
   * Boolean that specifies if the user is allowed to select more than one file.
   */
  @Prop({ reflect: true, mutable: false }) multiple: boolean;

  /**
   * FileList of uploaded files to input
   */
  @Prop({ mutable: true }) files: FileList;
  @Watch('files')
  watchFiles() {
    const filesContainer: string[] = [];
    const files = Array.from(this.files);

    files.map(file => {
      filesContainer.push(file['name']);
    });

    this.addFilesToFormData(files);
    this.value = [...filesContainer];
  }

  /**
   * Error message for an invalid file uploader element.
   */
  @Prop({ reflect: true, mutable: true }) errorMessage: string;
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
   * Hint displayed below the label.
   */
  @Prop({ reflect: true, mutable: false }) hint: string;

  /**
   * Array of validators
   */
  @Prop({ mutable: true }) validator: Array<
    string | ValidatorEntry | Validator<string | number | FileList>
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
   * Specifies if the file uploader is invalid.
   */
  @State() hasError: boolean;
  @Watch('hasError')
  validateHasError() {
    if (this.disabled) {
      this.hasError = false;
    }
  }

  /**
   * Read-only property of the file uploader, returns a ValidityState object that represents the validity states this element is in.
   */
  @Prop()
  get validity() {
    return this.internals.validity;
  }

  /**
   * If true, the file uploader will be focused on component render
   */
  @Prop({ reflect: true }) autofocus: boolean;

  /**
   * The ID of the form that the file uploader field belongs to.
   */
  @Prop({ reflect: true }) form?: string;

  /**
   * Set additional HTML attributes not available in component properties
   */
  @State() inheritedAttributes: Object = {};

  /**
   * Message announced to assistive technology when a file is removed.
   */
  @State() removedFileMessage: string = '';

  /**
   * Language of rendered component
   */
  @State() lang: string;

  /**
   * Events
   */

  /**
   * Emitted when the uploader has focus.
   */
  @StencilEvent() gcdsFocus!: EventEmitter<void>;

  /**
   * Emitted when the uploader loses focus.
   */
  @StencilEvent() gcdsBlur!: EventEmitter<void>;

  private onBlur = () => {
    if (this.validateOn == 'blur') {
      this.validate();
    }

    this.gcdsBlur.emit();
  };

  /**
   * Emitted when the user has made a file selection. Contains the new value in the event detail.
   */
  @StencilEvent() gcdsChange: EventEmitter<string[]>;

  /**
   * Emitted when the user has uploaded a file. Contains the new value in the event detail.
   */
  @StencilEvent() gcdsInput: EventEmitter<string[]>;

  private handleInput = (e, customEvent) => {
    const filesContainer: string[] = [];
    const files = Array.from(e.target.files);
    this.files = e.target.files;

    files.map(file => {
      filesContainer.push(file['name']);
    });

    this.addFilesToFormData(files);

    this.value = [...filesContainer];

    // Validate since the input loses focus when dialog opens
    if (this.validateOn == 'blur') {
      setTimeout(() => {
        this.validate();
      }, 100);
    }

    if (e.type === 'change') {
      const changeEvt = new e.constructor(e.type, e);
      this.el.dispatchEvent(changeEvt);
    } else {
      this.updateValidity();
    }

    customEvent.emit(this.value);
  };

  /**
   * Remove file and update value.
   */
  @StencilEvent() gcdsRemoveFile: EventEmitter;
  removeFile = e => {
    e.preventDefault();
    const fileName = e.target.closest('.file-uploader__uploaded-file')
      .childNodes[0].textContent;

    const filesContainer = this.value;
    const file = filesContainer.indexOf(fileName);

    if (file > -1) {
      filesContainer.splice(file, 1);

      // Add additional logic to remove file from input
      const dt = new DataTransfer();
      for (let f = 0; f < this.shadowElement.files.length; f++) {
        if (this.shadowElement.files[f].name != fileName) {
          dt.items.add(this.shadowElement.files[f]);
        }
      }

      this.shadowElement.files = dt.files;
      this.files = dt.files;
      this.addFilesToFormData(Array.from(this.shadowElement.files));
    }

    /* 
     * Provide focus management for removing files.
     * If there are multiple files, focus the first file.
     * If there is only one file, focus the file input.
     */
    let eventElement = e.target.closest('.file-uploader__uploaded-file').querySelector('button');
    const removeButton = this.uploadedFiles.indexOf(eventElement);
    if (this.uploadedFiles.length > 1) {
      this.uploadedFiles[removeButton !== 0 ? 0 : removeButton].focus();
    } else {
      this.shadowElement?.focus();
    }
    // reset uploadedFiles since render will repolulate the list of buttons
    this.uploadedFiles = [];

    this.value = [...filesContainer];
    this.removedFileMessage = `${i18n[this.lang].fileRemoved} ${fileName}`;
    this.gcdsRemoveFile.emit(this.value);
    this.gcdsChange.emit(this.value);
    this.el.dispatchEvent(
      new Event('change', { bubbles: true, composed: true }),
    );
    this.updateValidity();
  };

  /**
   * Call any active validators
   */
  @Method()
  async validate() {
    handleValidationResult(
      this.el as HTMLGcdsFileUploaderElement,
      this._validator.validate(this.shadowElement.files),
      this.label,
      this.gcdsError,
      this.gcdsValid,
      this.lang,
    );

    this.inputTitle = this.errorMessage;
  }

  /**
   * Check the validity of gcds-file-uploader
   */
  @Method()
  public async checkValidity(): Promise<boolean> {
    return this.internals.checkValidity();
  }

  /**
   * Get validationMessage of gcds-file-uploader
   */
  @Method()
  public async getValidationMessage(): Promise<string> {
    return this.internals.validationMessage;
  }

  /**
   * Emitted when the uploader has a validation error.
   */
  @StencilEvent() gcdsError!: EventEmitter<object>;

  /**
   * Emitted when the uploader has a validation error.
   */
  @StencilEvent() gcdsValid!: EventEmitter<object>;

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

  /*
   * Form internal functions
   */
  formResetCallback() {
    this.internals.setFormValue('');
    this.value = [];
  }

  formStateRestoreCallback(state) {
    this.internals.setFormValue(state);
    this.value = state;
  }

  /**
   * Update gcds-file-uploader's validity using internal input
   */
  private updateValidity() {
    if (!this.shadowElement) return;
    const validity = this.shadowElement.validity;

    let validationMessage = null;
    if (validity?.valueMissing) {
      validationMessage = this.lang === 'en' ? 'You must upload a file to continue.' : 'Vous devez téléverser un fichier pour continuer.';
    }

    this.internals.setValidity(
      validity,
      validationMessage,
      this.shadowElement,
    );

    // Set input title when HTML error occruring
    this.inputTitle = validationMessage;
  }

  /*
   * Set form data for internals
   */
  private addFilesToFormData = files => {
    const formData = new FormData();

    if (files.length > 0) {
      files.forEach(file => {
        formData.append(this.name, file, file.name);
      });
    }

    this.internals.setFormValue(formData);
  };

  /*
   * Handle drop event on file uploader
   */
  private handleDrop(e) {
    e.preventDefault();

    const droppedFiles = e.dataTransfer.files;

    if (droppedFiles && droppedFiles.length > 0) {
      const dt = new DataTransfer();
      for (const file of droppedFiles) {
        dt.items.add(file);
      }

      if (dt.files.length > 0) {
        this.shadowElement.files = dt.files;
        this.files = dt.files;
      }

      this.gcdsChange.emit(this.value);
      this.el.dispatchEvent(
        new Event('change', { bubbles: true, composed: true }),
      );
      this.updateValidity();
    }

    // Focus file input after drop
    this.shadowElement.focus();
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

    this.validateDisabledSelect();
    this.validateHasError();
    this.validateErrorMessage();

    // Assign required validator if needed
    requiredValidator(this.el, 'file');

    this.validateValidator();

    this.inheritedAttributes = inheritAttributes(this.el, this.shadowElement);
  }

  async componentDidLoad() {
    this.updateValidity();

    // Logic to enable autofocus
    if (this.autofocus) {
      requestAnimationFrame(() => {
        this.shadowElement?.focus();
      });
    }
  }

  render() {
    const {
      accept,
      disabled,
      errorMessage,
      hasError,
      hint,
      label,
      hideLabel,
      lang,
      multiple,
      name,
      required,
      uploaderId,
      value,
      inputTitle,
      autofocus,
      form,
      inheritedAttributes,
      removedFileMessage,
    } = this;

    const attrsInput = {
      accept,
      disabled,
      multiple,
      name,
      required,
      value,
      title: inputTitle,
      autofocus,
      form,
      ...inheritedAttributes,
      'aria-describedby': `${inheritedAttributes['aria-describedby']
        ? `${inheritedAttributes['aria-describedby']} `
        : ''
        }file-uploader__summary`,
    };

    const attrsLabel = {
      label,
      required,
    };

    if (hint || errorMessage) {
      const hintID = hint ? `hint-${uploaderId} ` : '';
      const errorID = errorMessage ? `error-message-${uploaderId} ` : '';
      attrsInput['aria-describedby'] =
        `${hintID}${errorID}${attrsInput['aria-describedby']}`;
    }

    return (
      <Host>
        <div
          class={`gcds-file-uploader-wrapper ${disabled ? 'gcds-disabled' : ''
            } ${hasError ? 'gcds-error' : ''}`}
        >
          <gcds-label
            {...attrsLabel}
            hide-label={hideLabel}
            label-for={uploaderId}
            lang={lang}
          />

          {hint ? <gcds-hint hint-id={uploaderId}>{hint}</gcds-hint> : null}

          {errorMessage ? (
            <gcds-error-message messageId={uploaderId}>
              {errorMessage}
            </gcds-error-message>
          ) : null}

          <div
            class={`file-uploader__input ${value.length > 0 ? 'uploaded-files' : ''
              }`}
            onDrop={e => this.handleDrop(e)}
            onDragOver={e => e.preventDefault()}
          >
            <button
              type="button"
              tabindex="-1"
              onClick={() => this.shadowElement.click()}
            >
              {i18n[lang].button.upload}
            </button>
            <input
              type="file"
              id={uploaderId}
              {...attrsInput}
              onBlur={() => this.onBlur()}
              onFocus={() => this.gcdsFocus.emit()}
              onInput={e => this.handleInput(e, this.gcdsInput)}
              onChange={e => this.handleInput(e, this.gcdsChange)}
              aria-invalid={hasError ? 'true' : 'false'}
              ref={element =>
                (this.shadowElement = element as HTMLInputElement)
              }
            />
            {value.length > 0 ? (
              <gcds-sr-only id="file-uploader__summary">
                <span>{i18n[lang].summary.selected} </span>
                {value.map(file => (
                  <span>{file} </span>
                ))}
              </gcds-sr-only>
            ) : (
              <gcds-sr-only id="file-uploader__summary">
                {i18n[lang].summary.unselected}
              </gcds-sr-only>
            )}
            <gcds-sr-only role="status" aria-live="polite">
              {removedFileMessage}
            </gcds-sr-only>
          </div>

          {value.length > 0
            ? value.map(file => (
              <div
                class="file-uploader__uploaded-file"
                aria-label={`${i18n[lang].removeFile} ${file}.`}
              >
                <gcds-text margin-bottom="0">{file}</gcds-text>
                <button
                  onClick={e => this.removeFile(e)}
                  ref={element => {
                    if (element && !this.uploadedFiles.includes(element)) {
                      this.uploadedFiles = [...this.uploadedFiles, element];
                    }
                  }}
                >
                  <span>{i18n[lang].button.remove}</span>
                  <gcds-icon name="close" size="text" margin-left="150" />
                </button>
              </div>
            ))
            : null}
        </div>
      </Host>
    );
  }
}
