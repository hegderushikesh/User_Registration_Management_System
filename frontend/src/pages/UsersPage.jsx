import PageContainer from '../components/PageContainer';
import StatusBadge from '../components/StatusBadge';

function UsersPage() {
  return (
    <PageContainer
      title="Users"
      subtitle="User registration and management features will be implemented here."
    >
      <div className="card">
        <div className="card-header">
          <h2>Module Placeholder</h2>
          <StatusBadge label="Pending Implementation" variant="neutral" />
        </div>
        <p className="muted-text">
          The frontend router and reusable layout components are configured. User
          registration forms, validation, profile uploads, and management views will be
          added in the next phase.
        </p>
      </div>
    </PageContainer>
  );
}

export default UsersPage;
