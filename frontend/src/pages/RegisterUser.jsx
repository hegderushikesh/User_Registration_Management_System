import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import UserForm from '../components/UserForm';
import { createUser, getUserById, updateUser } from '../services/userService';

function RegisterUser() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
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
        const response = await getUserById(id);
        if (isMounted) {
          setUserData(response.data);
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
          const response = await updateUser(id, formData);
          navigate('/users', {
            state: {
              notification: {
                type: 'success',
                message: response.message || 'User updated successfully.',
        },
          },
    });
  } else {
  const response = await createUser(formData);
  setFormKey((prev) => prev + 1);
  setNotification({
    type: 'success',
    message: response.message || 'User registered successfully.',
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
    title={isEditMode ? 'Edit User' : 'Register User'}
    subtitle={
      isEditMode
        ? 'Modify account information and profile details.'
        : 'Create a new user account in the directory.'
    }
    actions={
      <Link to="/users" className="btn btn-secondary">
        Back to Dashboard
      </Link>
    }
  >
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

    <div className="panel">
      {loadingUser ? (
        <div className="panel-body">
          <p className="muted-text">Loading user details...</p>
        </div>
      ) : loadError ? (
        <div className="panel-body">
          <div className="alert-error" role="alert">
            <p style={{ margin: '0 0 0.75rem' }}>{loadError}</p>
            <Link to="/users" className="btn btn-secondary btn-sm">
              Back to Dashboard
            </Link>
          </div>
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
