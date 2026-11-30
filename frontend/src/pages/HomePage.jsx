import { useEffect, useState } from 'react';
import PageContainer from '../components/PageContainer';
import StatusBadge from '../components/StatusBadge';
import apiClient from '../services/apiClient';

function HomePage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadInitialHealth = async () => {
      try {
        const response = await apiClient.get('/health');
        if (isMounted) {
          setHealth(response.data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setHealth(null);
          setError(err.message || 'Unable to connect to the backend API.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInitialHealth();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiClient.get('/health');
      setHealth(response.data);
    } catch (err) {
      setHealth(null);
      setError(err.message || 'Unable to connect to the backend API.');
    } finally {
      setLoading(false);
    }
  };

  const badgeVariant = loading ? 'warning' : error ? 'error' : 'success';
  const badgeLabel = loading
    ? 'Checking...'
    : error
      ? 'Disconnected'
      : 'Connected';

  return (
    <PageContainer
      title="User Registration Management System"
      subtitle="MERN stack workspace initialized and ready for feature development."
    >
      <div className="card">
        <div className="card-header">
          <h2>Backend Health Check</h2>
          <StatusBadge label={badgeLabel} variant={badgeVariant} />
        </div>

        {loading && <p className="muted-text">Checking API and database status...</p>}

        {error && (
          <div className="alert-error" role="alert">
            <strong>Connection Error:</strong> {error}
          </div>
        )}

        {health && !loading && (
          <dl className="status-grid">
            <div>
              <dt>API Status</dt>
              <dd>{health.status}</dd>
            </div>
            <div>
              <dt>Environment</dt>
              <dd>{health.environment}</dd>
            </div>
            <div>
              <dt>Database</dt>
              <dd>{health.database?.status || 'unknown'}</dd>
            </div>
            <div>
              <dt>Uptime</dt>
              <dd>{health.uptime}s</dd>
            </div>
          </dl>
        )}

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRefresh}
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Refresh Health Check'}
          </button>
        </div>
      </div>
    </PageContainer>
  );
}

export default HomePage;
