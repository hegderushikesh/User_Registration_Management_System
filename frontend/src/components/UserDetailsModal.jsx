import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUserById } from '../services/userService';
import UserDetailsView from './UserDetailsView';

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

          <UserDetailsView user={user} />
        </div>

        <div className="modal-footer">
          {user && (
            <>
              <Link
                to={`/users/${user._id}`}
                state={{ user }}
                className="btn btn-secondary"
                onClick={onClose}
              >
                Open Full Page
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onEdit(user)}
              >
                Edit User
              </button>
            </>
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
