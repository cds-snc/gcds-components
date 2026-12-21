import { EventEmitter } from '@stencil/core';
import { ValidatorReturn } from '../validators';
import {
  format,
  logError,
  isValid,
  isValidDate,
  isValidDay,
  handleValidationResult,
  handleErrors,
  formatHTMLErrorMessage,
  validateRadioCheckboxGroup,
  assignLanguage,
} from './utils';

import { validationErrors as I18N } from './i18n/validation-errors';

describe('format', () => {
  it('returns Fallback Button Label', () => {
    expect(format(undefined)).toEqual('Fallback Button Label');
  });

  it('renders label with given string', () => {
    expect(format('Vanilla JS button')).toEqual(' Vanilla JS button');
  });
});

describe('logError', () => {
  it('creates error message with required attributes', () => {
    const errorSpy = jest.spyOn(console, 'error');

    logError('gcds-component', ['requiredAttr']);

    expect(errorSpy).toHaveBeenCalledWith(
      'gcds-component: Render error, please check required properties. (requiredAttr) | gcds-component: Erreur de rendu, veuillez vérifier les propriétés requises. (requiredAttr)',
    );
  });

  it('creates error message with excluded optional attributes', () => {
    const errorSpy = jest.spyOn(console, 'error');

    logError(
      'gcds-component',
      ['requiredAttr', 'optionalAttr'],
      ['optionalAttr'],
    );

    expect(errorSpy).toHaveBeenCalledWith(
      'gcds-component: Render error, please check required properties. (requiredAttr) | gcds-component: Erreur de rendu, veuillez vérifier les propriétés requises. (requiredAttr)',
    );
  });

  it('creates error message with no attributes', () => {
    const errorSpy = jest.spyOn(console, 'error');

    logError('gcds-component', [], []);

    expect(errorSpy).toHaveBeenCalledWith(
      'gcds-component: Render error, please check required properties. () | gcds-component: Erreur de rendu, veuillez vérifier les propriétés requises. ()',
    );
  });

  it('creates error message with same attributes in required and optional arrays', () => {
    const errorSpy = jest.spyOn(console, 'error');

    logError('gcds-component', ['sameAttr'], ['sameAttr']);

    expect(errorSpy).toHaveBeenCalledWith(
      'gcds-component: Render error, please check required properties. () | gcds-component: Erreur de rendu, veuillez vérifier les propriétés requises. ()',
    );
  });
});

describe('isValidDate', () => {
  it('returns true - full format', () => {
    expect(isValidDate('1991-03-03')).toEqual(true);
  });

  it('returns true - full format - forced format', () => {
    expect(isValidDate('1991-03-03', 'full')).toEqual(true);
  });

  it('returns true - full format - leap year', () => {
    expect(isValidDate('1992-02-29')).toEqual(true);
  });

  it('returns true - compact format', () => {
    expect(isValidDate('1991-03')).toEqual(true);
  });

  it('returns true - compact format - forced format', () => {
    expect(isValidDate('1991-03', 'compact')).toEqual(true);
  });

  it('returns false - full format - invalid month', () => {
    expect(isValidDate('1991-13-03')).toEqual(false);
  });

  it('returns false - full format - invalid day', () => {
    expect(isValidDate('1991-02-29')).toEqual(false);
  });

  it('returns false - compact format - invalid month', () => {
    expect(isValidDate('1991-1')).toEqual(false);
  });

  it('returns false - full format - invalid year', () => {
    expect(isValidDate('199-02-29')).toEqual(false);
  });

  it('returns false - compact format - invalid year', () => {
    expect(isValidDate('199-1')).toEqual(false);
  });

  it('returns false - full format - force compact', () => {
    expect(isValidDate('1991-03-03', 'compact')).toEqual(false);
  });

  it('returns false - compact format - force full', () => {
    expect(isValidDate('1991-03', 'full')).toEqual(false);
  });
});

describe('isValidDay', () => {
  const results: Array<{
    date: string;
    res: boolean;
  }> = [
    {
      date: '1990-04-30',
      res: true,
    },
    {
      date: '1990-04',
      res: true,
    },
    {
      date: '2020-02-29',
      res: true,
    },
    {
      date: '2021-02-29',
      res: false,
    },
    {
      date: '2021-04-31',
      res: false,
    },
  ];
  results.forEach(i =>
    it(`Should return "${i.res}" for ${i.date}`, () => {
      expect(isValidDay(i.date)).toBe(i.res);
    }),
  );
});

describe('handleValidationResult', () => {
  it('gcds-input - invalid response', () => {
    const input = document.createElement('gcds-input');

    input.label = 'Test input';
    input.inputId = 'test';
    input.name = 'testinput';
    input.required = true;

    const validateResponse: ValidatorReturn = {
      valid: false,
      reason: {
        en: 'Enter information to continue.',
        fr: 'Saisissez des renseignements pour continuer.',
      },
    };

    const gcdsError: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const errorSpy = jest.spyOn(gcdsError, 'emit');

    const gcdsValid: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const validSpy = jest.spyOn(gcdsValid, 'emit');

    handleValidationResult(
      input,
      validateResponse,
      input.label,
      gcdsError,
      gcdsValid,
      'en',
    );
    expect(errorSpy).toHaveBeenCalled();
    expect(validSpy).toHaveBeenCalledTimes(0);
    expect(input.errorMessage).toEqual('Enter information to continue.');
  });
  it('gcds-input - valid response', () => {
    const input = document.createElement('gcds-input');

    input.label = 'Test input';
    input.inputId = 'test';
    input.name = 'testinput';
    input.required = true;

    const validateResponse: ValidatorReturn = {
      valid: true,
      reason: {
        en: 'Enter information to continue.',
        fr: 'Saisissez des renseignements pour continuer.',
      },
    };

    const gcdsError: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const errorSpy = jest.spyOn(gcdsError, 'emit');

    const gcdsValid: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const validSpy = jest.spyOn(gcdsValid, 'emit');

    handleValidationResult(
      input,
      validateResponse,
      input.label,
      gcdsError,
      gcdsValid,
      'en',
    );

    expect(errorSpy).toHaveBeenCalledTimes(0);
    expect(validSpy).toHaveBeenCalled();
    expect(input.errorMessage).toEqual('');
  });
  it('gcds-date-input - invalid response', () => {
    const input = document.createElement('gcds-date-input');

    input.legend = 'Test input';
    input.name = 'testinput';
    input.format = 'full';
    input.required = true;

    const validateResponse: ValidatorReturn = {
      valid: false,
      reason: {
        en: 'Enter information to continue.',
        fr: 'Saisissez des renseignements pour continuer.',
      },
    };

    const gcdsError: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const errorSpy = jest.spyOn(gcdsError, 'emit');

    const gcdsValid: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const validSpy = jest.spyOn(gcdsValid, 'emit');

    handleValidationResult(
      input,
      validateResponse,
      input.legend,
      gcdsError,
      gcdsValid,
      'en',
      { day: false, month: false, year: false },
    );
    expect(errorSpy).toHaveBeenCalled();
    expect(validSpy).toHaveBeenCalledTimes(0);
    expect(input.errorMessage).toEqual('Enter information to continue.');
  });
  it('gcds-date-input - valid response', () => {
    const input = document.createElement('gcds-date-input');

    input.legend = 'Test input';
    input.name = 'testinput';
    input.format = 'full';
    input.required = true;

    const validateResponse: ValidatorReturn = {
      valid: true,
      reason: {
        en: 'Enter information to continue.',
        fr: 'Saisissez des renseignements pour continuer.',
      },
    };

    const gcdsError: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const errorSpy = jest.spyOn(gcdsError, 'emit');

    const gcdsValid: EventEmitter<void> = {
      emit: jest.fn(),
    };
    const validSpy = jest.spyOn(gcdsValid, 'emit');

    handleValidationResult(
      input,
      validateResponse,
      input.legend,
      gcdsError,
      gcdsValid,
      'en',
      { day: false, month: false, year: false },
    );
    expect(errorSpy).toHaveBeenCalledTimes(0);
    expect(validSpy).toHaveBeenCalled();
    expect(input.errorMessage).toEqual('');
  });
});
describe('hasErrors', () => {
  it('returns false', () => {
    expect(
      isValid(['property1', 'property2'], ['property1', 'property2']),
    ).toEqual(false);
  });
  it('returns true', () => {
    expect(isValid([], ['property1', 'property1'])).toEqual(true);
  });
});

describe('handleErrors', () => {
  it('valid string property', () => {
    expect(handleErrors([], 'property', 'value')).toEqual([]);
  });
  it('valid boolean property', () => {
    expect(handleErrors([], 'property', true)).toEqual([]);
  });
  it('valid object property', () => {
    expect(handleErrors([], 'property', { key: 'value' })).toEqual([]);
  });
  it('invalid property - empty', () => {
    expect(handleErrors([], 'property', '')).toEqual(['property']);
  });
  it('invalid property - null value', () => {
    expect(handleErrors([], 'property', null)).toEqual(['property']);
  });
  it('invalid property - just whitespace', () => {
    expect(handleErrors([], 'property', ' ')).toEqual(['property']);
  });
  it('valid string property - remove from errors', () => {
    expect(
      handleErrors(['property1', 'property2'], 'property1', 'value'),
    ).toEqual(['property2']);
  });

  describe('formatHTMLErrorMessage', () => {
    const Input = document.createElement('gcds-input');
    const EmailInput = Object.assign(document.createElement('gcds-input'), {
      type: 'email',
      value: 'invalid-email',
    });
    const UrlInput = Object.assign(document.createElement('gcds-input'), {
      type: 'url',
      value: 'invalid-url',
    });
    const MaxlengthInput = Object.assign(document.createElement('gcds-input'), {
      maxlength: '5',
      value: '2345678',
    });
    const MinlengthInput = Object.assign(document.createElement('gcds-input'), {
      minlength: '5',
      value: '234',
    });
    const MinInput = Object.assign(document.createElement('gcds-input'), {
      min: '5',
      type: 'number',
      value: '234',
    });
    const MaxInput = Object.assign(document.createElement('gcds-input'), {
      max: '5',
      type: 'number',
      value: '234',
    });
    const StepInput = Object.assign(document.createElement('gcds-input'), {
      step: '5',
      type: 'number',
      value: '7',
    });
    const results: Array<{
      error: string;
      element: HTMLGcdsInputElement;
      lang: string;
      res: string;
    }> = [
      {
        error: 'valueMissing',
        element: Input,
        lang: 'en',
        res: I18N['en'].valueMissing,
      },
      {
        error: 'valueMissing',
        element: Input,
        lang: 'fr',
        res: I18N['fr'].valueMissing,
      },
      {
        error: 'patternMismatch',
        element: Input,
        lang: 'en',
        res: I18N['en'].patternMismatch,
      },
      {
        error: 'patternMismatch',
        element: Input,
        lang: 'fr',
        res: I18N['fr'].patternMismatch,
      },
      {
        error: 'badInput',
        element: Input,
        lang: 'en',
        res: I18N['en'].badInput,
      },
      {
        error: 'badInput',
        element: Input,
        lang: 'fr',
        res: I18N['fr'].badInput,
      },
      {
        error: 'valueMissing',
        element: Input,
        lang: 'en',
        res: I18N['en'].valueMissing,
      },
      {
        error: 'valueMissing',
        element: Input,
        lang: 'fr',
        res: I18N['fr'].valueMissing,
      },
      {
        error: 'typeMismatch',
        element: EmailInput,
        lang: 'en',
        res: I18N['en'].typeMismatch.email,
      },
      {
        error: 'typeMismatch',
        element: EmailInput,
        lang: 'fr',
        res: I18N['fr'].typeMismatch.email,
      },
      {
        error: 'typeMismatch',
        element: UrlInput,
        lang: 'en',
        res: I18N['en'].typeMismatch.url,
      },
      {
        error: 'typeMismatch',
        element: UrlInput,
        lang: 'fr',
        res: I18N['fr'].typeMismatch.url,
      },
      {
        error: 'tooLong',
        element: MaxlengthInput,
        lang: 'en',
        res: I18N['en'].tooLong
          .replace('{max}', String(MaxlengthInput.maxlength))
          .replace('{current}', String(MaxlengthInput.value.length)),
      },
      {
        error: 'tooLong',
        element: MaxlengthInput,
        lang: 'fr',
        res: I18N['fr'].tooLong
          .replace('{max}', String(MaxlengthInput.maxlength))
          .replace('{current}', String(MaxlengthInput.value.length)),
      },
      {
        error: 'tooShort',
        element: MinlengthInput,
        lang: 'en',
        res: I18N['en'].tooShort
          .replace('{min}', String(MinlengthInput.minlength))
          .replace('{current}', String(MinlengthInput.value.length)),
      },
      {
        error: 'tooShort',
        element: MinlengthInput,
        lang: 'fr',
        res: I18N['fr'].tooShort
          .replace('{min}', String(MinlengthInput.minlength))
          .replace('{current}', String(MinlengthInput.value.length)),
      },
      {
        error: 'rangeUnderflow',
        element: MinInput,
        lang: 'en',
        res: I18N['en'].rangeUnderflow.replace('{min}', MinInput.min),
      },
      {
        error: 'rangeUnderflow',
        element: MinInput,
        lang: 'fr',
        res: I18N['fr'].rangeUnderflow.replace('{min}', MinInput.min),
      },
      {
        error: 'rangeOverflow',
        element: MaxInput,
        lang: 'en',
        res: I18N['en'].rangeOverflow.replace('{max}', MaxInput.max),
      },
      {
        error: 'rangeOverflow',
        element: MaxInput,
        lang: 'fr',
        res: I18N['fr'].rangeOverflow.replace('{max}', MaxInput.max),
      },
      {
        error: 'stepMismatch',
        element: StepInput,
        lang: 'en',
        res: I18N['en'].stepMismatch
          .replace(
            '{lower}',
            String(
              Math.floor(Number(StepInput.value) / Number(StepInput.step)) *
                Number(StepInput.step),
            ),
          )
          .replace(
            '{upper}',
            String(
              Math.floor(Number(StepInput.value) / Number(StepInput.step)) *
                Number(StepInput.step) +
                Number(StepInput.step),
            ),
          ),
      },
      {
        error: 'stepMismatch',
        element: StepInput,
        lang: 'fr',
        res: I18N['fr'].stepMismatch
          .replace(
            '{lower}',
            String(
              Math.floor(Number(StepInput.value) / Number(StepInput.step)) *
                Number(StepInput.step),
            ),
          )
          .replace(
            '{upper}',
            String(
              Math.floor(Number(StepInput.value) / Number(StepInput.step)) *
                Number(StepInput.step) +
                Number(StepInput.step),
            ),
          ),
      },
    ];
    results.forEach(i =>
      it(`Should return "${i.res}" for ${i.error}`, () => {
        expect(formatHTMLErrorMessage(i.error, i.lang, i.element)).toEqual(
          i.res,
        );
      }),
    );

    const stepMessage = (lang: string, lower: string, upper: string) =>
      I18N[lang].stepMismatch
        .replace('{lower}', lower)
        .replace('{upper}', upper);
    const decimalCases: Array<{
      attrs: Record<string, string>;
      lower: string;
      upper: string;
    }> = [
      // #1545: 0.01 steps gave 3.2800000000000002
      {
        attrs: { step: '0.01', value: '3.2789654444444444' },
        lower: '3.27',
        upper: '3.28',
      },
      {
        attrs: { step: '0.2', min: '0.1', value: '0.4' },
        lower: '0.3',
        upper: '0.5',
      },
      { attrs: { step: '0.1', value: '0.35' }, lower: '0.3', upper: '0.4' },
      { attrs: { step: '1e-3', value: '1.00049' }, lower: '1', upper: '1.001' },
      {
        attrs: { step: '0.5', min: '0.25', value: '1' },
        lower: '0.75',
        upper: '1.25',
      },
      { attrs: { step: '5', value: '7' }, lower: '5', upper: '10' },
    ];
    decimalCases.forEach(({ attrs, lower, upper }) =>
      ['en', 'fr'].forEach(lang =>
        it(`Should give ${lower} and ${upper} for step ${attrs.step}, value ${attrs.value} (${lang})`, () => {
          const el = Object.assign(document.createElement('gcds-input'), {
            type: 'number',
            ...attrs,
          });
          expect(formatHTMLErrorMessage('stepMismatch', lang, el)).toEqual(
            stepMessage(lang, lower, upper),
          );
        }),
      ),
    );
  });
});

describe('validateRadioCheckboxGroup', () => {
  it('returns valid when one element is valid - radio buttons', () => {
    const elements: HTMLInputElement[] = [
      Object.assign(document.createElement('input'), {
        type: 'radio',
        value: '1',
        validity: { valid: true } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'radio',
        value: '2',
        validity: { valid: false } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'radio',
        value: '3',
        validity: { valid: false } as ValidityState,
      }),
    ];

    const validity = validateRadioCheckboxGroup(elements);
    expect(validity.valueMissing).toEqual(false);
    expect(validity.valid).toEqual(true);
  });
  it('returns invalid when all elements are invalid - radio buttons', () => {
    const elements: HTMLInputElement[] = [
      Object.assign(document.createElement('input'), {
        type: 'radio',
        value: '1',
        validity: { valid: false } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'radio',
        value: '2',
        validity: { valid: false } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'radio',
        value: '3',
        validity: { valid: false } as ValidityState,
      }),
    ];

    const validity = validateRadioCheckboxGroup(elements);
    expect(validity.valueMissing).toEqual(true);
    expect(validity.valid).toEqual(false);
  });
  it('returns valid when one element is valid - checkboxes', () => {
    const elements: HTMLInputElement[] = [
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '1',
        validity: { valid: true } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '2',
        validity: { valid: false } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '3',
        validity: { valid: false } as ValidityState,
      }),
    ];

    const validity = validateRadioCheckboxGroup(elements);
    expect(validity.valueMissing).toEqual(false);
    expect(validity.valid).toEqual(true);
  });
  it('returns valid when more than one element is valid - checkboxes', () => {
    const elements: HTMLInputElement[] = [
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '1',
        validity: { valid: true } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '2',
        validity: { valid: true } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '3',
        validity: { valid: false } as ValidityState,
      }),
    ];

    const validity = validateRadioCheckboxGroup(elements);
    expect(validity.valueMissing).toEqual(false);
    expect(validity.valid).toEqual(true);
  });
  it('returns invalid when all elements are invalid - checkboxes', () => {
    const elements: HTMLInputElement[] = [
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '1',
        validity: { valid: false } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '2',
        validity: { valid: false } as ValidityState,
      }),
      Object.assign(document.createElement('input'), {
        type: 'checkbox',
        value: '3',
        validity: { valid: false } as ValidityState,
      }),
    ];

    const validity = validateRadioCheckboxGroup(elements);
    expect(validity.valueMissing).toEqual(true);
    expect(validity.valid).toEqual(false);
  });
});

describe('assignLanguage', () => {
  it('assigns language based on element lang attribute - French', () => {
    const element = document.createElement('div');
    element.setAttribute('lang', 'fr');

    expect(assignLanguage(element)).toEqual('fr');

    // Generalize fr-CA to fr
    element.setAttribute('lang', 'fr-CA');

    expect(assignLanguage(element)).toEqual('fr');
  });

  it('assigns language based on element lang attribute - English', () => {
    const element = document.createElement('div');
    element.setAttribute('lang', 'en');

    expect(assignLanguage(element)).toEqual('en');

    // Generalize en-CA to en
    element.setAttribute('lang', 'en-CA');

    expect(assignLanguage(element)).toEqual('en');
  });

  it('assigns language based on closest parent lang attribute', () => {
    const parentElement = document.createElement('div');
    parentElement.setAttribute('lang', 'fr');

    const childElement = document.createElement('div');
    parentElement.appendChild(childElement);

    expect(assignLanguage(childElement)).toEqual('fr');

    parentElement.setAttribute('lang', 'en');

    expect(assignLanguage(childElement)).toEqual('en');
  });

  it('defaults to English when no lang attribute is found', () => {
    const element = document.createElement('div');

    expect(assignLanguage(element)).toEqual('en');
  });
});
