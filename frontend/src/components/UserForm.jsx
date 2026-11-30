import { useEffect, useRef, useState } from 'react';
import { resolveProfileImageUrl } from '../services/userService';
import {
  COUNTRY_OPTIONS,
  COUNTRY_STATES,
  GENDER_OPTIONS,
  HOBBY_OPTIONS,
} from '../utils/formOptions';
import { getLocalTodayIso, validateField, validateUserForm } from '../utils/validation';

const formatDateForInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

const buildInitialValues = (initialData) => ({
  fullName: initialData?.fullName || '',
  email: initialData?.email || '',
  password: '',
  confirmPassword: '',
  mobileNumber: initialData?.mobileNumber || '',
  age: initialData?.age ?? '',
  dateOfBirth: formatDateForInput(initialData?.dateOfBirth),
  gender: initialData?.gender || '',
  country: initialData?.country || '',
  state: initialData?.state || '',
  hobbies: Array.isArray(initialData?.hobbies) ? initialData.hobbies : [],
  profilePicture: null,
  address: initialData?.address || '',
  termsAccepted: Boolean(initialData?.termsAccepted),
});

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      {message}
    </p>
  );
}

function UserForm({
  initialData = null,
  isEditMode = false,
  onSubmit,
  isSubmitting = false,
  serverFieldErrors = null,
  onClearServerFieldError,
  onResetForm,
}) {
  const [values, setValues] = useState(() => buildInitialValues(initialData));
  const [errors, setErrors] = useState({});
  const [localPreviewUrl, setLocalPreviewUrl] = useState('');
  const [todayIso] = useState(() => getLocalTodayIso());

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef('');

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const mergedErrors = {
    ...(serverFieldErrors || {}),
    ...errors,
  };

  const stateOptions = COUNTRY_STATES[values.country] || [];
  const existingImageUrl = !localPreviewUrl
      ? resolveProfileImageUrl(initialData?.profilePicture)
      : '';
  const previewSrc = localPreviewUrl || existingImageUrl;

  const updateFieldError = (fieldName, nextValues) => {
    const fieldError = validateField(fieldName, nextValues[fieldName], nextValues, {
      isEditMode,
    });
    setErrors((prev) => {
      if (!fieldError && !prev[fieldName]) return prev;
      const next = { ...prev };
      if (fieldError) {
        next[fieldName] = fieldError;
      } else {
        delete next[fieldName];
      }
      return next;
    });
  };

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    const nextValues = {
      ...values,
      [name]: nextValue,
      ...(name === 'country' ? { state: '' } : {}),
    };

    setValues(nextValues);

    if (serverFieldErrors?.[name] && onClearServerFieldError) {
      onClearServerFieldError(name);
    }

    if (mergedErrors[name] || name === 'termsAccepted') {
      updateFieldError(name, nextValues);
    }

    if (name === 'password' && (nextValues.confirmPassword || errors.confirmPassword)) {
      updateFieldError('confirmPassword', nextValues);
    }

    if (name === 'country' && errors.state) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.state;
        return next;
      });
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    updateFieldError(name, values);
  };

  const handleHobbyToggle = (hobby) => {
    const exists = values.hobbies.includes(hobby);
    const nextHobbies = exists
      ? values.hobbies.filter((item) => item !== hobby)
      : [...values.hobbies, hobby];

    setValues((prev) => ({ ...prev, hobbies: nextHobbies }));
  };

  const revokePreviewUrl = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    setLocalPreviewUrl('');
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    const nextValues = { ...values, profilePicture: file };
    setValues(nextValues);

    const fileError = validateField('profilePicture', file, nextValues, { isEditMode });
    setErrors((prev) => {
      const next = { ...prev };
      if (fileError) {
        next.profilePicture = fileError;
      } else {
        delete next.profilePicture;
      }
      return next;
    });

    revokePreviewUrl();
    if (file && !fileError) {
      const objectUrl = URL.createObjectURL(file);
      previewUrlRef.current = objectUrl;
      setLocalPreviewUrl(objectUrl);
    }
  };

  const handleRemoveSelectedFile = () => {
    revokePreviewUrl();
    setValues((prev) => ({ ...prev, profilePicture: null }));
    setErrors((prev) => {
      if (!prev.profilePicture) return prev;
      const next = { ...prev };
      delete next.profilePicture;
      return next;
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    revokePreviewUrl();
    setValues(buildInitialValues(initialData));
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onResetForm) {
      onResetForm();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateUserForm(values, { isEditMode });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    const formData = new FormData();
    formData.append('fullName', values.fullName.trim());
    formData.append('email', values.email.trim().toLowerCase());

    if (!isEditMode || values.password.trim() !== '') {
      formData.append('password', values.password);
    }

    formData.append('mobileNumber', values.mobileNumber.trim());
    formData.append('age', String(values.age));
    formData.append('dateOfBirth', values.dateOfBirth);
    formData.append('gender', values.gender);
    formData.append('country', values.country);
    formData.append('state', values.state);
    formData.append('hobbies', JSON.stringify(values.hobbies));
    formData.append('address', values.address.trim());
    formData.append('termsAccepted', String(values.termsAccepted));

    if (values.profilePicture instanceof File) {
      formData.append('profilePicture', values.profilePicture);
    }

    await onSubmit(formData);
  };

  return (
    <form className="user-form" onSubmit={handleSubmit} noValidate>
      <section className="form-section" aria-labelledby="section-account">
        <div className="form-section-header">
          <h2 id="section-account" className="form-section-title">
            Account Information
          </h2>
          <p className="form-section-desc">
            Primary login credentials and account identity.
          </p>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              Full Name <span className="required-mark">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className={`form-control ${mergedErrors.fullName ? 'has-error' : ''}`}
              value={values.fullName}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter full name"
              aria-invalid={Boolean(mergedErrors.fullName)}
              aria-describedby={mergedErrors.fullName ? 'fullName-error' : undefined}
            />
            <FieldError id="fullName-error" message={mergedErrors.fullName} />
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address <span className="required-mark">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className={`form-control ${mergedErrors.email ? 'has-error' : ''}`}
              value={values.email}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="name@company.com"
              aria-invalid={Boolean(mergedErrors.email)}
              aria-describedby={mergedErrors.email ? 'email-error' : undefined}
            />
            <FieldError id="email-error" message={mergedErrors.email} />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password{' '}
              {isEditMode ? (
                <span className="label-hint">(Leave blank to keep current)</span>
              ) : (
                <span className="required-mark">*</span>
              )}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className={`form-control ${mergedErrors.password ? 'has-error' : ''}`}
              value={values.password}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder={
                isEditMode ? 'Enter new password (optional)' : 'Minimum 8 characters'
              }
              autoComplete="new-password"
              aria-invalid={Boolean(mergedErrors.password)}
              aria-describedby={mergedErrors.password ? 'password-error' : undefined}
            />
            <FieldError id="password-error" message={mergedErrors.password} />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password{' '}
              {!isEditMode && <span className="required-mark">*</span>}
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className={`form-control ${mergedErrors.confirmPassword ? 'has-error' : ''}`}
              value={values.confirmPassword}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Re-enter password"
              autoComplete="new-password"
              aria-invalid={Boolean(mergedErrors.confirmPassword)}
              aria-describedby={
                mergedErrors.confirmPassword ? 'confirmPassword-error' : undefined
              }
            />
            <FieldError
              id="confirmPassword-error"
              message={mergedErrors.confirmPassword}
            />
          </div>
        </div>
      </section>

      <section className="form-section" aria-labelledby="section-personal">
        <div className="form-section-header">
          <h2 id="section-personal" className="form-section-title">
            Personal Details
          </h2>
          <p className="form-section-desc">
            Contact number and demographic information.
          </p>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="mobileNumber" className="form-label">
              Mobile Number <span className="required-mark">*</span>
            </label>
            <input
              id="mobileNumber"
              name="mobileNumber"
              type="tel"
              className={`form-control ${mergedErrors.mobileNumber ? 'has-error' : ''}`}
              value={values.mobileNumber}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="+14155552671"
              aria-invalid={Boolean(mergedErrors.mobileNumber)}
              aria-describedby={
                mergedErrors.mobileNumber ? 'mobileNumber-error' : undefined
              }
            />
            <FieldError id="mobileNumber-error" message={mergedErrors.mobileNumber} />
          </div>

          <div className="form-group">
            <label htmlFor="age" className="form-label">
              Age <span className="required-mark">*</span>
            </label>
            <input
              id="age"
              name="age"
              type="number"
              min="1"
              max="120"
              className={`form-control ${mergedErrors.age ? 'has-error' : ''}`}
              value={values.age}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Enter age"
              aria-invalid={Boolean(mergedErrors.age)}
              aria-describedby={mergedErrors.age ? 'age-error' : undefined}
            />
            <FieldError id="age-error" message={mergedErrors.age} />
          </div>

          <div className="form-group">
            <label htmlFor="dateOfBirth" className="form-label">
              Date of Birth <span className="required-mark">*</span>
            </label>
            <input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              max={todayIso}
              className={`form-control ${mergedErrors.dateOfBirth ? 'has-error' : ''}`}
              value={values.dateOfBirth}
              onChange={handleInputChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(mergedErrors.dateOfBirth)}
              aria-describedby={
                mergedErrors.dateOfBirth ? 'dateOfBirth-error' : undefined
              }
            />
            <FieldError id="dateOfBirth-error" message={mergedErrors.dateOfBirth} />
          </div>

          <fieldset className="form-group form-fieldset">
            <legend className="form-label">
              Gender <span className="required-mark">*</span>
            </legend>
            <div
              className="radio-group"
              role="radiogroup"
              aria-describedby={mergedErrors.gender ? 'gender-error' : undefined}
            >
              {GENDER_OPTIONS.map((option) => (
                <label key={option} className="choice-label">
                  <input
                    type="radio"
                    name="gender"
                    value={option}
                    checked={values.gender === option}
                    onChange={handleInputChange}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            <FieldError id="gender-error" message={mergedErrors.gender} />
          </fieldset>
        </div>
      </section>

      <section className="form-section" aria-labelledby="section-location">
        <div className="form-section-header">
          <h2 id="section-location" className="form-section-title">
            Location &amp; Address
          </h2>
          <p className="form-section-desc">
            Regional placement and mailing address.
          </p>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="country" className="form-label">
              Country <span className="required-mark">*</span>
            </label>
            <select
              id="country"
              name="country"
              className={`form-control ${mergedErrors.country ? 'has-error' : ''}`}
              value={values.country}
              onChange={handleInputChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(mergedErrors.country)}
              aria-describedby={mergedErrors.country ? 'country-error' : undefined}
            >
              <option value="">Select a country</option>
              {COUNTRY_OPTIONS.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
            <FieldError id="country-error" message={mergedErrors.country} />
          </div>

          <div className="form-group">
            <label htmlFor="state" className="form-label">
              State <span className="required-mark">*</span>
            </label>
            <select
              id="state"
              name="state"
              className={`form-control ${mergedErrors.state ? 'has-error' : ''}`}
              value={values.state}
              onChange={handleInputChange}
              onBlur={handleBlur}
              disabled={!values.country}
              aria-invalid={Boolean(mergedErrors.state)}
              aria-describedby={mergedErrors.state ? 'state-error' : undefined}
            >
              <option value="">
                {values.country ? 'Select a state' : 'Select a country first'}
              </option>
              {stateOptions.map((stateName) => (
                <option key={stateName} value={stateName}>
                  {stateName}
                </option>
              ))}
            </select>
            <FieldError id="state-error" message={mergedErrors.state} />
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="address" className="form-label">
              Address
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              className={`form-control ${mergedErrors.address ? 'has-error' : ''}`}
              value={values.address}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Street address, city, postal code"
              aria-invalid={Boolean(mergedErrors.address)}
              aria-describedby={mergedErrors.address ? 'address-error' : undefined}
            />
            <FieldError id="address-error" message={mergedErrors.address} />
          </div>
        </div>
      </section>

      <section className="form-section" aria-labelledby="section-profile">
        <div className="form-section-header">
          <h2 id="section-profile" className="form-section-title">
            Profile &amp; Preferences
          </h2>
          <p className="form-section-desc">
            Profile image, interests, and terms confirmation.
          </p>
        </div>

        <div className="form-grid">
          <div className="form-group form-group-full">
            <label htmlFor="profilePicture" className="form-label">
              Profile Picture{' '}
              <span className="label-hint">(JPEG, PNG, WEBP, GIF — max 2 MB)</span>
            </label>
            <div className="upload-row">
              <input
                ref={fileInputRef}
                id="profilePicture"
                name="profilePicture"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className={`form-control file-input ${
                  mergedErrors.profilePicture ? 'has-error' : ''
                }`}
                onChange={handleFileChange}
                aria-invalid={Boolean(mergedErrors.profilePicture)}
                aria-describedby={
                  mergedErrors.profilePicture ? 'profilePicture-error' : undefined
                }
              />
              {values.profilePicture && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleRemoveSelectedFile}
                >
                  Remove
                </button>
              )}
            </div>
            {previewSrc && (
              <div className="image-preview-wrap">
                <img
                  src={previewSrc}
                  alt="Profile preview"
                  className="image-preview"
                />
              </div>
            )}
            <FieldError id="profilePicture-error" message={mergedErrors.profilePicture} />
          </div>

          <fieldset className="form-group form-group-full form-fieldset">
            <legend className="form-label">Hobbies / Interests</legend>
            <div className="checkbox-grid">
              {HOBBY_OPTIONS.map((hobby) => (
                <label key={hobby} className="choice-label">
                  <input
                    type="checkbox"
                    name="hobbies"
                    value={hobby}
                    checked={values.hobbies.includes(hobby)}
                    onChange={() => handleHobbyToggle(hobby)}
                  />
                  <span>{hobby}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="form-group form-group-full">
            <label className="terms-label" htmlFor="termsAccepted">
              <input
                id="termsAccepted"
                name="termsAccepted"
                type="checkbox"
                checked={values.termsAccepted}
                onChange={handleInputChange}
                aria-invalid={Boolean(mergedErrors.termsAccepted)}
                aria-describedby={
                  mergedErrors.termsAccepted ? 'termsAccepted-error' : undefined
                }
              />
              <span>
                I accept the Terms and Conditions <span className="required-mark">*</span>
              </span>
            </label>
            <FieldError id="termsAccepted-error" message={mergedErrors.termsAccepted} />
          </div>
        </div>
      </section>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleReset}
          disabled={isSubmitting}
        >
          Reset
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting
            ? isEditMode
              ? 'Updating...'
              : 'Registering...'
            : isEditMode
              ? 'Update User'
              : 'Register User'}
        </button>
      </div>
    </form>
  );
}

export default UserForm;
