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
      subtitle="Account and profile record retrieved from the directory."
      actions={
        <Link to="/users" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      }
    >
      <div className="panel">
        {loading ? (
          <div className="panel-body">
            <p className="muted-text" role="status">
              Loading user details...
            </p>
          </div>
        ) : error ? (
          <div className="panel-body">
            <div className="alert-error" role="alert">
              <p style={{ margin: '0 0 0.75rem' }}>{error}</p>
              <Link to="/users" className="btn btn-secondary btn-sm">
                Back to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="panel-body">
              <UserDetailsView user={user} />
            </div>
            <div className="form-actions">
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
