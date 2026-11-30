import { COUNTRY_STATES, GENDER_OPTIONS } from './formOptions.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^\+?[0-9]{7,15}$/;

export const MAX_PROFILE_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const getLocalTodayIso = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isValidPastDate = (dateString) => {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}/.test(String(dateString))) return false;
  const datePart = String(dateString).slice(0, 10);
  const parsed = new Date(`${datePart}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return datePart < getLocalTodayIso();
};

/**
 * Validates a single field against current form values and mode.
 * Returns an empty string when valid, or an error message string when invalid.
 */
export const validateField = (
  name,
  value,
  formValues = {},
  { isEditMode = false } = {}
) => {
  switch (name) {
    case 'fullName': {
      const trimmed = String(value || '').trim();
      if (!trimmed) return 'Full name is required.';
      if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
      if (trimmed.length > 100) return 'Full name cannot exceed 100 characters.';
      return '';
    }

    case 'email': {
      const trimmed = String(value || '').trim();
      if (!trimmed) return 'Email address is required.';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
      return '';
    }

    case 'password': {
      const password = String(value || '');
      if (isEditMode && password.trim() === '') return '';
      if (!password) return 'Password is required.';
      if (password.length < 8) return 'Password must be at least 8 characters.';
      return '';
    }

    case 'confirmPassword': {
      const confirm = String(value || '');
      const password = String(formValues.password || '');
      if (isEditMode && password.trim() === '' && confirm === '') return '';
      if (!confirm) return 'Please confirm your password.';
      if (confirm !== password) return 'Passwords do not match.';
      return '';
    }

    case 'mobileNumber': {
      const trimmed = String(value || '').trim();
      if (!trimmed) return 'Mobile number is required.';
      if (!MOBILE_REGEX.test(trimmed)) {
        return 'Mobile number must be 7 to 15 digits (optional leading +).';
      }
      return '';
    }

    case 'age': {
      if (value === '' || value === null || value === undefined) {
        return 'Age is required.';
      }
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1 || num > 120) {
        return 'Age must be a whole number between 1 and 120.';
      }
      return '';
    }

    case 'dateOfBirth': {
      if (!value) return 'Date of birth is required.';
      if (!isValidPastDate(value)) {
        return 'Please enter a valid date of birth in the past.';
      }
      return '';
    }

    case 'gender': {
      if (!value) return 'Please select a gender.';
      if (!GENDER_OPTIONS.includes(value)) return 'Please select a valid gender.';
      return '';
    }

    case 'country': {
      if (!String(value || '').trim()) return 'Please select a country.';
      return '';
    }

    case 'state': {
      const selectedCountry = formValues.country;
      const trimmed = String(value || '').trim();
      if (!trimmed) return 'Please select a state.';
      if (selectedCountry && COUNTRY_STATES[selectedCountry]) {
        if (!COUNTRY_STATES[selectedCountry].includes(trimmed)) {
          return 'Please select a valid state for the chosen country.';
        }
      }
      return '';
    }

    case 'profilePicture': {
      if (!value || !(value instanceof File)) return '';
      if (!ALLOWED_IMAGE_TYPES.includes(value.type)) {
        return 'Only JPEG, PNG, WEBP, or GIF images are allowed.';
      }
      if (value.size > MAX_PROFILE_IMAGE_SIZE) {
        return 'Profile picture must be 2 MB or smaller.';
      }
      return '';
    }

    case 'address': {
      if (String(value || '').length > 500) {
        return 'Address cannot exceed 500 characters.';
      }
      return '';
    }

    case 'termsAccepted': {
      if (value !== true) {
        return 'You must accept the terms and conditions.';
      }
      return '';
    }

    default:
      return '';
  }
};

const VALIDATED_FIELDS = [
  'fullName',
  'email',
  'password',
  'confirmPassword',
  'mobileNumber',
  'age',
  'dateOfBirth',
  'gender',
  'country',
  'state',
  'profilePicture',
  'address',
  'termsAccepted',
];

/**
 * Validates the entire user form and returns a map of field -> error message.
 */
export const validateUserForm = (formValues, options = { isEditMode: false }) => {
  const errors = {};

  for (const field of VALIDATED_FIELDS) {
    const error = validateField(field, formValues[field], formValues, options);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
};
