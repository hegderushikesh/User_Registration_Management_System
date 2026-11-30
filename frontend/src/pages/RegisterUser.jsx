import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import UserForm from '../components/UserForm';
import apiClient from '../services/apiClient';

function RegisterUser() {
  const { id } = useParams();
  const location = useLocation();
  const isEditMode = Boolean(id);
  const preloadedUser = location.state?.user || null;

  const [userData, setUserData] = useState(preloadedUser);
  const [loadingUser, setLoadingUser] = useState(Boolean(id && !preloadedUser));
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    const fetchUser = async () => {
      try {
        const response = await apiClient.get(`/users/${id}`);
        if (isMounted) {
          setUserData(response.data.data);
          setLoadError('');
          setFormKey((prev) => prev + 1);
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(err.message || 'Unable to load user details.');
        }
      } finally {
        if (isMounted) {
          setLoadingUser(false);
        }
      }
    };

    fetchUser();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleClearServerFieldError = (fieldName) => {
    setServerFieldErrors((prev) => {
      if (!prev[fieldName]) return prev;
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
  };

  const handleResetForm = () => {
    setNotification(null);
    setServerFieldErrors({});
  };

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setNotification(null);
    setServerFieldErrors({});

    try {
      if (isEditMode) {
        const response = await apiClient.put(`/users/${id}`, formData);
        setUserData(response.data.data);
        setFormKey((prev) => prev + 1);
        setNotification({
          type: 'success',
          message: response.data.message || 'User updated successfully.',
        });
      } else {
        const response = await apiClient.post('/users', formData);
        setFormKey((prev) => prev + 1);
        setNotification({
          type: 'success',
          message: response.data.message || 'User registered successfully.',
        });
      }
    } catch (err) {
      const mappedErrors = {};
      if (Array.isArray(err.errors)) {
        for (const item of err.errors) {
          if (item.field && item.message && !mappedErrors[item.field]) {
            mappedErrors[item.field] = item.message;
          }
        }
      }
      if (err.status === 409 && !mappedErrors.email) {
        mappedErrors.email = err.message;
      }

      setServerFieldErrors(mappedErrors);
      setNotification({
        type: 'error',
        message: err.message || 'Failed to save user. Please check your inputs.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer
      title={isEditMode ? 'Edit User' : 'Register New User'}
      subtitle={
        isEditMode
          ? 'Update user profile details. Leave password blank to keep the existing password.'
          : 'Complete the form below to register a new user account.'
      }
    >
      <div className="card">
        {notification && (
          <div
            className={`notification ${
              notification.type === 'success' ? 'alert-success' : 'alert-error'
            }`}
            role={notification.type === 'success' ? 'status' : 'alert'}
          >
            <span>{notification.message}</span>
          </div>
        )}

        {loadingUser ? (
          <p className="muted-text">Loading user details...</p>
        ) : loadError ? (
          <div className="alert-error" role="alert">
            <p style={{ margin: '0 0 0.75rem' }}>{loadError}</p>
            <Link to="/users" className="btn btn-secondary btn-sm">
              Back to Users
            </Link>
          </div>
        ) : (
          <UserForm
            key={isEditMode ? `${id}-${formKey}` : `create-${formKey}`}
            initialData={isEditMode ? userData : null}
            isEditMode={isEditMode}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            serverFieldErrors={serverFieldErrors}
            onClearServerFieldError={handleClearServerFieldError}
            onResetForm={handleResetForm}
          />
        )}
      </div>
    </PageContainer>
  );
}

export default RegisterUser;
