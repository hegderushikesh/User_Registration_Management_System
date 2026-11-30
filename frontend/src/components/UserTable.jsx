import { resolveProfileImageUrl } from '../services/userService';
import StatusBadge from './StatusBadge';

const getInitials = (fullName = '') => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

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

function UserAvatar({ user }) {
  const imageUrl = resolveProfileImageUrl(user.profilePicture);

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`${user.fullName}'s profile`}
        className="table-avatar"
      />
    );
  }

  return (
    <span className="table-avatar-fallback" aria-hidden="true">
      {getInitials(user.fullName)}
    </span>
  );
}

function UserTable({
  users,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  togglingUserId,
}) {
  return (
    <div className="users-table-wrap">
      <table className="users-table">
        <thead>
          <tr>
            <th>Profile Picture</th>
            <th>Full Name</th>
            <th>Email Address</th>
            <th>Mobile Number</th>
            <th>Gender</th>
            <th>Age</th>
            <th>Country</th>
            <th>Registration Date</th>
            <th>Account Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const isActive = user.status === 'Active';
            const isToggling = togglingUserId === user._id;

            return (
              <tr key={user._id}>
                <td data-label="Profile Picture">
                  <UserAvatar user={user} />
                </td>
                <td data-label="Full Name" className="cell-strong">
                  {user.fullName}
                </td>
                <td data-label="Email Address" className="cell-break">
                  {user.email}
                </td>
                <td data-label="Mobile Number">{user.mobileNumber}</td>
                <td data-label="Gender">{user.gender}</td>
                <td data-label="Age">{user.age}</td>
                <td data-label="Country">{user.country}</td>
                <td data-label="Registration Date">{formatDate(user.createdAt)}</td>
                <td data-label="Account Status">
                  <div className="status-cell">
                    <StatusBadge
                      label={user.status}
                      variant={isActive ? 'success' : 'neutral'}
                    />
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isActive}
                      aria-label={`Set ${user.fullName} status to ${
                        isActive ? 'Inactive' : 'Active'
                      }`}
                      className={`status-switch ${isActive ? 'is-on' : 'is-off'}`}
                      onClick={() => onToggleStatus(user)}
                      disabled={isToggling}
                      title={isActive ? 'Deactivate user' : 'Activate user'}
                    >
                      <span className="status-switch-thumb" />
                    </button>
                  </div>
                </td>
                <td data-label="Actions">
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => onView(user)}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => onEdit(user)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-xs"
                      onClick={() => onDelete(user)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;
