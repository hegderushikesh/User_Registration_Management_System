import { resolveProfileImageUrl } from '../services/userService';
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

function UserDetailsView({ user }) {
  if (!user) return null;

  const imageUrl = resolveProfileImageUrl(user.profilePicture);

  return (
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
  );
}

export default UserDetailsView;
