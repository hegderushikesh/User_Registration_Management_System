import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import UserDetailsView from '../components/UserDetailsView';
import { getUserById } from '../services/userService';

function UserDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const preloadedUser = location.state?.user || null;

  const [user, setUser] = useState(preloadedUser);
  const [loading, setLoading] = useState(!preloadedUser);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return undefined;

    let isMounted = true;

    const loadUser = async () => {
      try {
        const response = await getUserById(id);
        if (isMounted) {
          setUser(response.data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load user details.');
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
  }, [id]);

  return (
    <PageContainer
      title="User Profile Details"
      subtitle="Complete account and profile information retrieved from the backend."
    >
      <div className="card">
        {loading ? (
          <p className="muted-text" role="status">
            Loading user details...
          </p>
        ) : error ? (
          <div className="alert-error" role="alert">
            <p style={{ margin: '0 0 0.75rem' }}>{error}</p>
            <Link to="/users" className="btn btn-secondary btn-sm">
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <>
            <UserDetailsView user={user} />
            <div className="form-actions" style={{ marginTop: '1.5rem' }}>
              <Link to="/users" className="btn btn-secondary">
                Back to Dashboard
              </Link>
              {user && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    navigate(`/users/${user._id}/edit`, { state: { user } })
                  }
                >
                  Edit User
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </PageContainer>
  );
}

export default UserDetailsPage;
