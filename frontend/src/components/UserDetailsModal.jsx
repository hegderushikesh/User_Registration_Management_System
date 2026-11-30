import { useEffect, useState } from 'react';
import { getUserById, resolveProfileImageUrl } from '../services/userService';
import StatusBadge from './StatusBadge';

const formatDateTime = (value, includeTime = false) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  if (includeTime) {
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

function UserDetailsModal({ userId, initialUser, onClose, onEdit }) {
  const [user, setUser] = useState(initialUser || null);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) return undefined;

    let isMounted = true;

    const loadUser = async () => {
      try {
        const response = await getUserById(userId);
        if (isMounted) {
          setUser(response.data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load complete user details.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [userId, onClose]);

  if (!userId) return null;

  const imageUrl = resolveProfileImageUrl(user?.profilePicture);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel modal-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="user-details-title">User Details</h2>
          <button
            type="button"
            className="btn btn-secondary btn-xs"
            onClick={onClose}
            aria-label="Close user details"
          >
            Close
          </button>
        </div>

        <div className="modal-body">
          {loading && !user && <p className="muted-text">Loading user details...</p>}

          {error && (
            <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          {user && (
            <div className="details-layout">
              <div className="details-profile-header">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${user.fullName}'s profile`}
                    className="details-avatar"
                  />
                ) : (
                  <div className="details-avatar-fallback" aria-hidden="true">
                    {user.fullName?.slice(0, 2).toUpperCase() || '?'}
                  </div>
                )}
                <div>
                  <h3 className="details-name">{user.fullName}</h3>
                  <p className="muted-text">{user.email}</p>
                  <div style={{ marginTop: '0.45rem' }}>
                    <StatusBadge
                      label={user.status}
                      variant={user.status === 'Active' ? 'success' : 'neutral'}
                    />
                  </div>
                </div>
              </div>

              <dl className="details-grid">
                <div>
                  <dt>Mobile Number</dt>
                  <dd>{user.mobileNumber}</dd>
                </div>
                <div>
                  <dt>Age</dt>
                  <dd>{user.age}</dd>
                </div>
                <div>
                  <dt>Date of Birth</dt>
                  <dd>{formatDateTime(user.dateOfBirth)}</dd>
                </div>
                <div>
                  <dt>Gender</dt>
                  <dd>{user.gender}</dd>
                </div>
                <div>
                  <dt>Country</dt>
                  <dd>{user.country}</dd>
                </div>
                <div>
                  <dt>State</dt>
                  <dd>{user.state}</dd>
                </div>
                <div className="details-full">
                  <dt>Hobbies / Interests</dt>
                  <dd>
                    {Array.isArray(user.hobbies) && user.hobbies.length > 0
                      ? user.hobbies.join(', ')
                      : 'None specified'}
                  </dd>
                </div>
                <div className="details-full">
                  <dt>Address</dt>
                  <dd>{user.address || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Terms Accepted</dt>
                  <dd>{user.termsAccepted ? 'Yes' : 'No'}</dd>
                </div>
                <div>
                  <dt>Registration Date</dt>
                  <dd>{formatDateTime(user.createdAt, true)}</dd>
                </div>
                <div>
                  <dt>Last Updated</dt>
                  <dd>{formatDateTime(user.updatedAt, true)}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {user && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onEdit(user)}
            >
              Edit User
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserDetailsModal;
