import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import StatusBadge from '../components/StatusBadge';
import { getUsers } from '../services/userService';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

function HomePage() {
  const [recentUsers, setRecentUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecentUsers = useCallback(async () => {
    try {
      const response = await getUsers({ page: 1, limit: 5 });
      setRecentUsers(response.data || []);
      setTotalUsers(response.pagination?.total ?? 0);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load user directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

      const init = async () => {
        try {
          const response = await getUsers({ page: 1, limit: 5 });
          if (isMounted) {
            setRecentUsers(response.data || []);
            setTotalUsers(response.pagination?.total ?? 0);
            setError('');
          }
        } catch (err) {
          if (isMounted) {
            setError(err.message || 'Unable to load user directory.');
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      };

      init();

      return () => {
        isMounted = false;
      };
    }, []);

    const handleRetry = () => {
      setLoading(true);
      loadRecentUsers();
    };

    return (
    <PageContainer
      title="User Registration Management"
      subtitle="Onboard new accounts, maintain user profiles, and manage account access."
      actions={
        <>
          <Link to="/users" className="btn btn-secondary">
            Open Dashboard
          </Link>
          <Link to="/register" className="btn btn-primary">
            Register User
          </Link>
        </>
      }
    >
      <div className="panel">
        <div className="home-workflows">
          <div className="home-workflow-item">
            <h2 className="home-workflow-title">User Onboarding</h2>
            <p className="home-workflow-desc">
              Register accounts with validated personal, contact, regional, and profile
              picture details.
            </p>
            <Link to="/register" className="home-workflow-link">
              Create user account
            </Link>
          </div>

          <div className="home-workflow-item">
            <h2 className="home-workflow-title">Directory Administration</h2>
            <p className="home-workflow-desc">
              Search by name or email, filter by account status, update records, and
              manage activation state.
            </p>
            <Link to="/users" className="home-workflow-link">
              Manage directory
            </Link>
          </div>
        </div>

        <div className="panel-header">
          <h2>Recent Registrations</h2>
          <span className="toolbar-meta">
            {loading ? 'Loading...' : `${totalUsers} total`}
          </span>
        </div>

        {loading ? (
          <div className="state-box" role="status">
            <p className="muted-text">Loading recent registrations...</p>
          </div>
        ) : error ? (
          <div className="panel-body">
            <div className="alert-error" role="alert">
              <div className="error-row">
                <span>{error}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={handleRetry}
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        ) : recentUsers.length === 0 ? (
          <div className="state-box">
            <p className="empty-title">No registered users yet</p>
            <p className="muted-text">
              Register the first user account to populate the directory.
            </p>
            <div className="state-actions">
              <Link to="/register" className="btn btn-primary">
                Register User
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="users-table-wrap">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Country</th>
                    <th>Registered</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user._id}>
                      <td data-label="Full Name" className="cell-strong">
                        {user.fullName}
                      </td>
                      <td data-label="Email Address" className="cell-break">
                        {user.email}
                      </td>
                      <td data-label="Country">{user.country}</td>
                      <td data-label="Registered">{formatDate(user.createdAt)}</td>
                      <td data-label="Status">
                        <StatusBadge
                          label={user.status}
                          variant={user.status === 'Active' ? 'success' : 'neutral'}
                        />
                      </td>
                      <td data-label="Actions">
                        <div className="table-actions">
                          <Link
                            to={`/users/${user._id}`}
                            state={{ user }}
                            className="btn btn-secondary btn-xs"
                          >
                            View
                          </Link>
                          <Link
                            to={`/users/${user._id}/edit`}
                            state={{ user }}
                            className="btn btn-secondary btn-xs"
                          >
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="panel-footer home-footer">
        <Link to="/users" className="home-workflow-link">
          View all users in directory
        </Link>
      </div>
          </>
        )
}
      </div >
    </PageContainer >
  );
}

export default HomePage;
