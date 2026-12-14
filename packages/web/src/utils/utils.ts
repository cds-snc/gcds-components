import { EventEmitter } from '@stencil/core';
import { ValidatorReturn } from '../validators';
import { validationErrors } from './i18n/validation-errors';

export function format(label: string): string {
  return label ? ` ${label}` : 'Fallback Button Label';
}

export const inheritAttributes = (
  el: HTMLElement,
  shadowElement: HTMLElement,
  attributes: string[] = [],
) => {
  const attributeObject = {};
  const attributesToRemove = [];

  // Check for any aria attributes
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    if (attr.name.includes('aria-')) {
      attributeObject[attr.name] = attr.value;
      attributesToRemove.push(attr.name);
    }
  }

  // Check for attributes defined by component
  attributes.forEach(attr => {
    if (
      el.hasAttribute(attr) ||
      (shadowElement && shadowElement.hasAttribute(attr))
    ) {
      const value = el.getAttribute(attr) || shadowElement.getAttribute(attr);
      if (value !== null) {
        attributeObject[attr] =
          el.getAttribute(attr) || shadowElement.getAttribute(attr);
      }
      el.removeAttribute(attr);
    }
  });

  return attributeObject;
};

/*
 * Get language to use for component based on the following priority:
 * 1. lang attribute on component
 * 2. lang attribute on closest parent with a lang attribute
 * 3. default to English
 */
export const assignLanguage = (el: HTMLElement): string => {
  const rawLang =
    el.lang ||
    el.getAttribute('lang') ||
    closestElement('[lang]', el)?.getAttribute('lang') ||
    'en';

  return rawLang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
};

// Allows use of closest() function across shadow boundaries
export const closestElement = (selector, el) => {
  if (el) {
    return (
      (el &&
        el != document &&
        typeof window != 'undefined' &&
        el != window &&
        el.closest(selector)) ||
      closestElement(selector, el.getRootNode().host)
    );
  }

  return null;
};

export const observerConfig = {
  attributes: true,
  attributeOldValue: true,
  attributeFilter: ['lang'],
};

// For validation - check if element has a checked checkbox/radio sibling
export const elementGroupCheck = name => {
  let hasCheck = false;
  const element = document.querySelectorAll<HTMLFormElement>(
    `input[name=${name}]`,
  );
  for (let i = 0; i < element.length; i++) {
    if (element[i].checked) {
      hasCheck = true;
    }
  }
  return !hasCheck;
};

// Emit event with logic to cancel HTML events
// Returns false if event has been prevented
export const emitEvent = (
  e: Event,
  customEvent: EventEmitter,
  value?: unknown,
) => {
  const event = customEvent.emit(value);

  // Was the custom or native event interrupted
  if (event.defaultPrevented || e.defaultPrevented) {
    // Stop native HTML event in shadow-dom
    e.preventDefault();
    return false;
  }

  return true;
};

/* Log validation error for required properties in components
 * @param name - name of the component i.e. <gcds-*>
 * @param errorArr - array of attributes with errors
 * @param optionalAttrsArrToRemove - array of optional attributes with errors to be removed from this error message
 */
export const logError = (
  name: string,
  errorArr: string[],
  optionalAttrsArrToRemove?: string[],
) => {
  const engMsg = 'Render error, please check required properties.';
  const frMsg = 'Erreur de rendu, veuillez vérifier les propriétés requises.';
  const errors = [...errorArr];

  // remove any potential optional attributes from errors array
  if (optionalAttrsArrToRemove && optionalAttrsArrToRemove.length > 0) {
    for (const optionalAttr of optionalAttrsArrToRemove) {
      if (errors.includes(optionalAttr)) {
        errors.splice(errors.indexOf(optionalAttr), 1);
      }
    }
  }

  console.error(
    `${name}: ${engMsg} (${errors}) | ${name}: ${frMsg} (${errors})`,
  );
};

/* Log validation error for required properties in components
 * @param errors - array of attributes with errors
 * @param propertyName - name of the property being checked
 * @param property - value of the property being checked
 * @param external - boolean value for an external check on property value
 * @returns modified array of errors
 */
export const handleErrors = (
  errors: string[],
  propertyName: string,
  property: string | boolean | object,
  external: boolean = false,
) => {
  if (
    (property && typeof property === 'string' && property.trim() === '') ||
    !property ||
    property === '' ||
    external
  ) {
    if (!errors.includes(propertyName)) {
      errors.push(propertyName);
    }
  } else if (errors.includes(propertyName)) {
    errors.splice(errors.indexOf(propertyName), 1);
  }

  return errors;
};

/* Compare errors array to required props array
 * @param errors - array of attributes with errors
 * @param requiredProps - array of required properties to check against
 * @returns boolean if no matching errors
 */
export const isValid = (errors: string[], requiredProps: string[]) => {
  const intersection = errors.filter(x => requiredProps.includes(x));

  return intersection.length > 0 ? false : true;
};

/* Check for valid date
 * @param dateString - the date to check
 */
export const isValidDate = (
  dateString: string,
  forceFormat?: 'full' | 'compact',
) => {
  // Define regex pattern to match YYYY-MM-DD format
  const fullregex = /^\d{4}-\d{2}-\d{2}$/;
  const compactregex = /^\d{4}-\d{2}$/;
  let format = '';

  // Check if the format matches the regex
  if (fullregex.test(dateString)) {
    format = 'full';
  } else if (compactregex.test(dateString)) {
    format = 'compact';
  } else {
    return false;
  }

  if (forceFormat && format != forceFormat) {
    return false;
  }

  // Parse the date string into a Date object
  const formattedDate = `${dateString}${format === 'compact' ? '-15' : ''}`;

  return isValidDay(formattedDate);
};

export function isValidDay(date) {
  const [year, month, day] = date.split('-').map(Number);

  const thirtyOneDays = [1, 3, 5, 7, 8, 10, 12];
  const thirtyDays = [4, 6, 9, 11];

  if (month < 1 || month > 12) {
    return false;
  } else if (thirtyDays.includes(month) && (day < 1 || day > 30)) {
    return false;
  } else if (thirtyOneDays.includes(month) && (day < 1 || day > 31)) {
    return false;
  } else if (!isLeapYear(year) && month === 2 && (day < 1 || day > 28)) {
    return false;
  } else if (isLeapYear(year) && month === 2 && (day < 1 || day > 29)) {
    return false;
  }

  return true;
}

function isLeapYear(y: number) {
  return !(y & 3 || (!(y % 25) && y & 15));
}

/* Handle the returned validation result by assigning properties and emitting events
 * @param element - the gcds form element that is being validated
 * @param validationResult - the object returned from the validator
 * @param label - the label of the form element
 * @param errorEv - the gcdsError event emitter
 * @param validEv - the gcdsValid event emitter
 * @param lang - the current language
 * @param errors - default errors object to pass back for more complicated validation scenarios
 */
export function handleValidationResult(
  element:
    | HTMLGcdsInputElement
    | HTMLGcdsDateInputElement
    | HTMLGcdsRadiosElement
    | HTMLGcdsCheckboxesElement
    | HTMLGcdsFileUploaderElement
    | HTMLGcdsSelectElement
    | HTMLGcdsTextareaElement,
  validationResult: ValidatorReturn,
  label: string,
  errorEv: EventEmitter,
  validEv: EventEmitter,
  lang: string,
  errors?: object,
) {
  if (!validationResult.valid) {
    element.errorMessage = validationResult.reason[lang];
    errorEv.emit({
      message: `${label} - ${validationResult.reason[lang]}`,
    });

    if (validationResult.errors) {
      return validationResult.errors;
    }
  } else {
    element.errorMessage = '';
    validEv.emit();
  }

  return errors;
}

/**
 * Format HTML error message based off assigned attributes
 * This lets us assign custom error messages
 *
 * @param error - the HTML validation error type
 * @param lang - the current language
 * @param el - the gcds form element that is being validated
 */
export function formatHTMLErrorMessage(error, lang, el) {
  switch (error) {
    case 'valueMissing':
      return validationErrors[lang][error];
    case 'typeMismatch':
      if (el.type === 'url' || el.type === 'email') {
        return validationErrors[lang][error][el.type];
      } else {
        return validationErrors[lang][error];
      }
    case 'tooLong':
      return validationErrors[lang][error]
        .replace('{max}', el.maxlength || el.characterCount)
        .replace('{current}', el.value.length);
    case 'tooShort':
      return validationErrors[lang][error]
        .replace('{min}', el.minlength)
        .replace('{current}', el.value.length);
    case 'rangeUnderflow':
      return validationErrors[lang][error].replace('{min}', el.min);
    case 'rangeOverflow':
      return validationErrors[lang][error].replace('{max}', el.max);
    case 'stepMismatch':
      const value = Number(el.value);
      const step = el.step === 'any' ? 0 : Number(el.step || 1);
      const base = el.min !== undefined && el.min !== null ? Number(el.min) : 0;
      const offset = (value - base) / step;

      // Round away float noise (0.01 steps gave 3.2800000000000002) to the
      // decimals the step and min are written with.
      const lower = roundTo(
        base + Math.floor(offset) * step,
        decimalPlaces(el.step, el.min),
      );
      const upper = roundTo(
        base + Math.ceil(offset) * step,
        decimalPlaces(el.step, el.min),
      );

      return validationErrors[lang][error]
        .replace('{lower}', lower)
        .replace('{upper}', upper);
    case 'badInput':
    case 'patternMismatch':
    default:
      return validationErrors[lang][error];
  }
}

/**
 * Most decimal places any of the number attributes is written with, e.g. 2
 * for "0.01" and 3 for "1e-3". Unset or non-numeric attributes count as 0.
 */
function decimalPlaces(...attrs: unknown[]): number {
  return Math.max(
    0,
    ...attrs.map(attr => {
      if (attr === undefined || attr === null || attr === '') {
        return 0;
      }
      const [mantissa, exponent] = String(attr).toLowerCase().split('e');
      const decimals =
        (mantissa.split('.')[1] || '').length - Number(exponent || 0);
      if (!Number.isFinite(decimals) || decimals < 0) {
        return 0;
      }
      return Math.min(decimals, 100);
    }),
  );
}

function roundTo(n: number, decimals: number): number {
  return Number(n.toFixed(decimals));
}

/**
 * Compare validity of radio buttons/checkboxes in a group
 * @param elements - array of HTMLInputElements in the group
 * @returns validity state object
 */
export function validateRadioCheckboxGroup(
  elements: HTMLInputElement[],
): ValidityState {
  if (elements && elements.length > 0) {
    const oneValid = elements.some(r => r.validity?.valid);

    const validity: ValidityState = {
      valueMissing: !oneValid,
      typeMismatch: false,
      patternMismatch: false,
      tooLong: false,
      tooShort: false,
      rangeUnderflow: false,
      rangeOverflow: false,
      stepMismatch: false,
      badInput: false,
      customError: false,
      valid: oneValid,
    };

    return validity;
  }
}
