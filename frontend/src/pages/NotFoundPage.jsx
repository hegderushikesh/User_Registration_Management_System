import { Link } from 'react-router-dom';
import PageContainer from '../components/PageContainer';

function NotFoundPage() {
  return (
    <PageContainer title="404 - Page Not Found">
      <div className="card">
        <p className="muted-text">The page you requested does not exist.</p>
        <div className="card-actions">
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}

export default NotFoundPage;
