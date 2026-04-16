// Validation Functions

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | undefined;
}

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate a value against rules
 */
export const validate = (value: any, rules: ValidationRule): ValidationResult => {
  if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
    return { isValid: false, error: 'This field is required' };
  }

  if (value && rules.minLength && value.length < rules.minLength) {
    return {
      isValid: false,
      error: `Must be at least ${rules.minLength} characters`
    };
  }

  if (value && rules.maxLength && value.length > rules.maxLength) {
    return {
      isValid: false,
      error: `Must not exceed ${rules.maxLength} characters`
    };
  }

  if (value && rules.pattern && !rules.pattern.test(value)) {
    return {
      isValid: false,
      error: 'Invalid format'
    };
  }

  if (rules.custom) {
    const customError = rules.custom(value);
    if (customError) {
      return { isValid: false, error: customError };
    }
  }

  return { isValid: true };
};

/**
 * Validation rules for common fields
 */
export const validationRules = {
  username: {
    required: true,
    minLength: 3,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9_]+$/,
  },
  password: {
    required: true,
    minLength: 6,
  },
  email: {
    required: false,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  phone: {
    required: false,
    pattern: /^0[0-9]{8,9}$/,
  },
  number: {
    required: false,
    pattern: /^[0-9]+$/,
  },
  price: {
    required: false,
    pattern: /^\d+(\.\d{1,2})?$/,
  },
};

/**
 * Custom validators
 */
export const validators = {
  thaiPhone: (value: string): string | undefined => {
    const pattern = /^0[0-9]{8,9}$/;
    if (value && !pattern.test(value)) {
      return 'Invalid Thai phone number format';
    }
  },

  thaiIdCard: (value: string): string | undefined => {
    const pattern = /^[0-9]{13}$/;
    if (value && !pattern.test(value)) {
      return 'Invalid Thai ID card number (must be 13 digits)';
    }
  },

  motorcycleLicensePlate: (value: string): string | undefined => {
    const pattern = /^[ก-ฮ]{2,3}[0-9]{4}$/;
    if (value && !pattern.test(value)) {
      return 'Invalid license plate format';
    }
  },

  positiveNumber: (value: number): string | undefined => {
    if (value <= 0) {
      return 'Must be a positive number';
    }
  },

  email: (value: string): string | undefined => {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (value && !pattern.test(value)) {
      return 'Invalid email format';
    }
  },
};