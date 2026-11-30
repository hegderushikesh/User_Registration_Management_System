import { Link } from 'react-router-dom';
import PageContainer from '../components/PageContainer';

function NotFoundPage() {
  return (
    <PageContainer title="404 - Page Not Found">
      <div className="panel">
        <div className="panel-body">
          <p className="muted-text">The requested route does not exist.</p>
        </div>
        <div className="panel-footer">
          <Link to="/users" className="btn btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}

export default NotFoundPage;
