import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
    ? 'Checking'
    : error
      ? 'Disconnected'
      : 'Operational';

  return (
    <div></div>
    // <PageContainer
    //   title="System Status"
    //   subtitle="API service and database connectivity diagnostics."
    //   actions={
    //     <Link to="/users" className="btn btn-primary">
    //       Open Dashboard
    //     </Link>
    //   }
    // >
    //   <div className="panel">
    //     <div className="panel-header">
    //       <h2>Service Health</h2>
    //       <StatusBadge label={badgeLabel} variant={badgeVariant} />
    //     </div>

    //     {loading && (
    //       <div className="panel-body">
    //         <p className="muted-text" role="status">
    //           Checking API and database status...
    //         </p>
    //       </div>
    //     )}

    //     {error && !loading && (
    //       <div className="panel-body">
    //         <div className="alert-error" role="alert">
    //           <strong>Connection Error:</strong> {error}
    //         </div>
    //       </div>
    //     )}

    //     {health && !loading && (
    //       <table className="meta-table">
    //         <tbody>
    //           <tr>
    //             <th scope="row">API Status</th>
    //             <td>{health.status}</td>
    //           </tr>
    //           <tr>
    //             <th scope="row">Environment</th>
    //             <td>{health.environment}</td>
    //           </tr>
    //           <tr>
    //             <th scope="row">Database</th>
    //             <td>{health.database?.status || 'unknown'}</td>
    //           </tr>
    //           <tr>
    //             <th scope="row">Server Uptime</th>
    //             <td>{health.uptime}s</td>
    //           </tr>
    //         </tbody>
    //       </table>
    //     )}

    //     <div className="panel-footer">
    //       <button
    //         type="button"
    //         className="btn btn-secondary"
    //         onClick={handleRefresh}
    //         disabled={loading}
    //       >
    //         {loading ? 'Checking...' : 'Refresh Status'}
    //       </button>
    //     </div>
    //   </div>
    // </PageContainer>
  );
}

export default HomePage;
