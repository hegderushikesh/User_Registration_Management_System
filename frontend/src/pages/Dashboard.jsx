import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import PageContainer from '../components/PageContainer';
import SearchFilter from '../components/SearchFilter';
import UserDetailsModal from '../components/UserDetailsModal';
import UserTable from '../components/UserTable';
import {
  deleteUser,
  getUsers,
  updateUserStatus,
} from '../services/userService';

const PAGE_LIMIT = 8;

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState(
    () => location.state?.notification || null
  );

  const [selectedUser, setSelectedUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingUserId, setTogglingUserId] = useState(null);

  useEffect(() => {
    if (location.state?.notification) {
      window.history.replaceState({}, '');
    }
  }, [location.state]);

  useEffect(() => {
    if (searchTerm === debouncedSearch) return undefined;

    const timer = setTimeout(() => {
      setLoading(true);
      setPage(1);
      setDebouncedSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, debouncedSearch]);

  const fetchUsersData = useCallback(async (queryOptions) => {
    try {
      const response = await getUsers(queryOptions);
      setUsers(response.data || []);
      setPagination(
        response.pagination || {
          total: 0,
          page: queryOptions.page,
          limit: PAGE_LIMIT,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        }
      );
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const response = await getUsers({
          search: debouncedSearch,
          status: statusFilter,
          page,
          limit: PAGE_LIMIT,
        });
        if (isMounted) {
          setUsers(response.data || []);
          setPagination(
            response.pagination || {
              total: 0,
              page,
              limit: PAGE_LIMIT,
              totalPages: 1,
              hasNextPage: false,
              hasPrevPage: false,
            }
          );
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load users.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, statusFilter, page]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
  };

  const handleStatusFilterChange = (value) => {
    if (value === statusFilter) return;
    setLoading(true);
    setStatusFilter(value);
    setPage(1);
  };

  const handleClearFilters = () => {
    if (!searchTerm && !debouncedSearch && !statusFilter && page === 1) return;
    if (debouncedSearch !== '' || statusFilter !== '' || page !== 1) {
      setLoading(true);
    }
    setSearchTerm('');
    setDebouncedSearch('');
    setStatusFilter('');
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    if (nextPage === page) return;
    setLoading(true);
    setPage(nextPage);
  };

  const handleEditUser = (user) => {
    navigate(`/users/${user._id}/edit`, {
      state: { user },
    });
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    setTogglingUserId(user._id);
    setNotification(null);

    try {
      const response = await updateUserStatus(user._id, nextStatus);
      const updatedUser = response.data;

      setNotification({
        type: 'success',
        message: response.message || `User status updated to ${nextStatus}.`,
      });

      if (statusFilter && updatedUser.status !== statusFilter) {
        const nextPage = users.length === 1 && page > 1 ? page - 1 : page;
        if (nextPage !== page) {
          setPage(nextPage);
        } else {
          await fetchUsersData({
            search: debouncedSearch,
            status: statusFilter,
            page: nextPage,
            limit: PAGE_LIMIT,
          });
        }
      } else {
        setUsers((prev) =>
          prev.map((item) => (item._id === user._id ? updatedUser : item))
        );
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Failed to update user status.',
      });
    } finally {
      setTogglingUserId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    setNotification(null);

    try {
      const response = await deleteUser(userToDelete._id);
      const deletedName = userToDelete.fullName;
      setUserToDelete(null);
      setNotification({
        type: 'success',
        message: response.message || `${deletedName} has been deleted.`,
      });

      const nextPage = users.length === 1 && page > 1 ? page - 1 : page;
      setLoading(true);
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchUsersData({
          search: debouncedSearch,
          status: statusFilter,
          page: nextPage,
          limit: PAGE_LIMIT,
        });
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Failed to delete user.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = Boolean(searchTerm.trim() || statusFilter);

  return (
    <PageContainer
      title="User Management Dashboard"
      subtitle="View, search, filter, update, activate/deactivate, and manage registered users."
    >
      <div className="dashboard-toolbar">
        <SearchFilter
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusFilterChange}
          onClearFilters={handleClearFilters}
        />
        <Link to="/register" className="btn btn-primary">
          + Register User
        </Link>
      </div>

      {notification && (
        <div
          className={`notification ${
            notification.type === 'success' ? 'alert-success' : 'alert-error'
          }`}
          role={notification.type === 'success' ? 'status' : 'alert'}
        >
          <span>{notification.message}</span>
        </div>
      )}

      {error && (
        <div className="alert-error notification" role="alert">
          <div className="error-row">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-secondary btn-xs"
              onClick={() => {
                setLoading(true);
                fetchUsersData({
                  search: debouncedSearch,
                  status: statusFilter,
                  page,
                  limit: PAGE_LIMIT,
                });
              }}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      <div className="card dashboard-card">
        <div className="card-header">
          <h2>
            Registered Users{' '}
            <span className="count-pill">{pagination.total}</span>
          </h2>
        </div>

        {loading ? (
          <div className="state-box" role="status">
            <p className="muted-text">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="state-box">
            <p className="empty-title">
              {hasFilters ? 'No matching users found' : 'No registered users yet'}
            </p>
            <p className="muted-text">
              {hasFilters
                ? 'Try adjusting your search query or status filter.'
                : 'Get started by registering the first user.'}
            </p>
            <div className="state-actions">
              {hasFilters ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClearFilters}
                >
                  Clear Filters
                </button>
              ) : (
                <Link to="/register" className="btn btn-primary">
                  Register New User
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <UserTable
              users={users}
              onView={(user) => setSelectedUser(user)}
              onEdit={handleEditUser}
              onDelete={(user) => setUserToDelete(user)}
              onToggleStatus={handleToggleStatus}
              togglingUserId={togglingUserId}
            />

            {pagination.totalPages > 1 && (
              <nav className="pagination-bar" aria-label="Users pagination">
                <span className="muted-text">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
                  total)
                </span>
                <div className="pagination-buttons">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => handlePageChange(page - 1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!pagination.hasNextPage}
                    onClick={() => handlePageChange(page + 1)}
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>

      <UserDetailsModal
        key={selectedUser?._id || 'closed'}
        userId={selectedUser?._id || null}
        initialUser={selectedUser}
        onClose={() => setSelectedUser(null)}
        onEdit={(user) => {
          setSelectedUser(null);
          handleEditUser(user);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(userToDelete)}
        title="Delete User"
        message={
          userToDelete
            ? `Are you sure you want to delete ${userToDelete.fullName} (${userToDelete.email})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete User"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setUserToDelete(null)}
      />
    </PageContainer>
  );
}

export default Dashboard;
