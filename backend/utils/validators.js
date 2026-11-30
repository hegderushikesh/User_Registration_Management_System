import { body, param, query, validationResult } from 'express-validator';

const MOBILE_REGEX = /^\+?[0-9]{7,15}$/;
const ALLOWED_GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
const ALLOWED_STATUSES = ['Active', 'Inactive'];

const getTodayIsoDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Normalizes hobbies input coming from either JSON bodies or multipart/form-data.
 */
const normalizeHobbies = (value) => {
  if (value === undefined || value === null || value === '') {
    return Array.isArray(value) ? value : [];
  }

  let items = value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        items = Array.isArray(parsed) ? parsed : [trimmed];
      } catch {
        items = trimmed.split(',');
      }
    } else {
      items = trimmed.split(',');
    }
  }

  if (!Array.isArray(items)) {
    return items;
  }

  return items
    .map((item) => (typeof item === 'string' ? item.trim() : item))
    .filter((item) => item !== '');
};

/**
 * Normalizes boolean form-data values ('true' / 'false') into booleans.
 */
const normalizeBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase();
    if (lower === 'true') return true;
    if (lower === 'false') return false;
  }
  return value;
};

/**
 * Builds shared validation rules for creating or updating a user.
 */
const buildUserValidationRules = (isUpdate = false) => {
  const wrapRequired = (chain, requiredMessage) =>
    isUpdate
      ? chain.optional({ values: 'undefined' })
      : chain.notEmpty().withMessage(requiredMessage);

  return [
    wrapRequired(
      body('fullName').trim(),
      'Full name is required'
    )
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),

    wrapRequired(
      body('email').trim(),
      'Email address is required'
    )
      .isEmail()
      .withMessage('Please provide a valid email address')
      .customSanitizer((value) => (typeof value === 'string' ? value.toLowerCase() : value)),

    // On update, treat empty/whitespace or null password as "not changing password"
    body('password')
      .customSanitizer((value) => {
        if (
          isUpdate &&
          (value === null || (typeof value === 'string' && value.trim() === ''))
        ) {
          return undefined;
        }
        return value;
      })
      .if((value) => !isUpdate || value !== undefined)
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long'),

    wrapRequired(
      body('mobileNumber').trim(),
      'Mobile number is required'
    )
      .matches(MOBILE_REGEX)
      .withMessage('Mobile number must contain 7 to 15 digits with an optional leading +'),

    wrapRequired(
      body('age'),
      'Age is required'
    )
      .isInt({ min: 1, max: 120 })
      .withMessage('Age must be a whole number between 1 and 120')
      .toInt(),

    wrapRequired(
      body('dateOfBirth'),
      'Date of birth is required'
    )
      .isISO8601()
      .withMessage('Date of birth must be a valid ISO-8601 date')
      .custom((value) => String(value).slice(0, 10) < getTodayIsoDate())
      .withMessage('Date of birth must be in the past')
      .customSanitizer((value) => new Date(`${String(value).slice(0, 10)}T00:00:00.000Z`)),

    wrapRequired(
      body('gender').trim(),
      'Gender is required'
    )
      .isIn(ALLOWED_GENDERS)
      .withMessage(`Gender must be one of: ${ALLOWED_GENDERS.join(', ')}`),

    wrapRequired(
      body('country').trim(),
      'Country is required'
    )
      .isLength({ min: 2, max: 100 })
      .withMessage('Country must be between 2 and 100 characters'),

    wrapRequired(
      body('state').trim(),
      'State is required'
    )
      .isLength({ min: 2, max: 100 })
      .withMessage('State must be between 2 and 100 characters'),

    body('hobbies')
      .optional({ values: 'undefined' })
      .customSanitizer(normalizeHobbies)
      .isArray()
      .withMessage('Hobbies must be an array of strings')
      .custom((items) =>
        items.every(
          (item) => typeof item === 'string' && item.length >= 1 && item.length <= 50
        )
      )
      .withMessage('Each hobby must be a non-empty string up to 50 characters'),

    body('address')
      .optional({ values: 'undefined' })
      .trim()
      .isLength({ max: 500 })
      .withMessage('Address cannot exceed 500 characters'),

    body('profilePicture')
      .optional({ values: 'undefined' })
      .trim()
      .isString()
      .withMessage('Profile picture must be a valid string path or URL')
      .custom(
        (value) =>
          value === '' ||
          value.startsWith('/uploads/') ||
          /^https?:\/\/.+/.test(value)
      )
      .withMessage('Profile picture must be a valid upload path or HTTP(S) URL'),

    ...(isUpdate
      ? [
          body('termsAccepted')
            .optional({ values: 'undefined' })
            .customSanitizer(normalizeBoolean)
            .custom((value) => value === true)
            .withMessage('You must accept the terms and conditions'),
        ]
      : [
          body('termsAccepted')
            .customSanitizer(normalizeBoolean)
            .custom((value) => value === true)
            .withMessage('You must accept the terms and conditions'),
        ]),

    body('status')
      .optional({ values: 'undefined' })
      .trim()
      .isIn(ALLOWED_STATUSES)
      .withMessage('Status must be either Active or Inactive'),
  ];
};

export const validateObjectId = [
  param('id').isMongoId().withMessage('Invalid user ID format'),
];

export const registerUserValidation = buildUserValidationRules(false);

export const updateUserValidation = buildUserValidationRules(true);

export const updateStatusValidation = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(ALLOWED_STATUSES)
    .withMessage('Status must be either Active or Inactive'),
];

export const getUsersQueryValidation = [
  query('search').optional().trim().isString().withMessage('Search must be a string'),
  query('status')
    .optional()
    .trim()
    .isIn([...ALLOWED_STATUSES, ''])
    .withMessage('Status filter must be Active or Inactive'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be an integer between 1 and 100')
    .toInt(),
];

/**
 * Formats express-validator errors and forwards them to centralized error handling.
 */
export const handleValidationErrors = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  const validationError = new Error(
    formattedErrors.map((err) => err.message).join(', ') || 'Validation failed'
  );
  validationError.statusCode = 400;
  validationError.validationErrors = formattedErrors;
  return next(validationError);
};
