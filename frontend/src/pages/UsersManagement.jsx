import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { apiFetch } from '../lib/api';
import Modal from '../components/Modal';
import PageLoader from '../components/PageLoader';

const PAGE_SIZE = 50;
const EMPTY_FORM = { name: '', email: '', password: '', role: 'analyst' };

export default function UsersManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const loadUsers = useCallback(async (pageToLoad = 1) => {
    const append = pageToLoad > 1;
    if (append) setLoadingMore(true);
    try {
      const { data, total: count } = await apiFetch('/api/users', { query: { page: pageToLoad, limit: PAGE_SIZE } });
      setUsers((prev) => (append ? [...prev, ...data] : data));
      setTotal(count ?? data.length);
      setPage(pageToLoad);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadUsers(1);
    apiFetch('/api/roles')
      .then(({ data }) => setRoles(data))
      .catch((err) => console.error('Failed to load roles:', err));
  }, [loadUsers]);

  const closeModal = useCallback(() => setShowModal(false), []);
  const updateForm = (field) => (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch('/api/users', { method: 'POST', body: formData });
      setShowModal(false);
      setFormData(EMPTY_FORM);
      loadUsers(1);
    } catch (err) {
      alert(`Error creating user: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await apiFetch(`/api/users/${userId}/role`, { method: 'PUT', body: { role: newRole } });
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u)));
    } catch (err) {
      alert(`Failed to update role: ${err.message}`);
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to remove user "${name}"?`)) return;
    try {
      await apiFetch(`/api/users/${userId}`, { method: 'DELETE' });
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setTotal((t) => Math.max(t - 1, 0));
    } catch (err) {
      alert(`Failed to remove user: ${err.message}`);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-on-surface tracking-tight">User Administration & Provisioning</h1>
          <p className="text-xs text-secondary">
            Manage organization members, assign roles, and control active workspace credentials
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="h-10 px-4 bg-primary text-on-primary flex items-center justify-center gap-2 text-xs font-semibold hover:bg-on-primary-fixed-variant transition-colors w-full sm:w-auto shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">person_add</span>
          <span>Create New User</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-surface border border-outline-variant shadow-sm">
        <div className="p-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase text-secondary tracking-wider font-label">
            Provisioned Users ({total})
          </span>
          <span className="hidden sm:inline text-xs text-secondary font-mono">Database: erp_app.users</span>
        </div>

        {loading ? (
          <PageLoader label="Querying users..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container text-secondary font-semibold uppercase tracking-wider border-b border-outline-variant">
                <tr>
                  <th className="py-3 px-3 sm:px-4">User</th>
                  <th className="py-3 px-4 hidden md:table-cell">Email</th>
                  <th className="py-3 px-3 sm:px-4">Role</th>
                  <th className="py-3 px-4 hidden lg:table-cell">Status</th>
                  <th className="py-3 px-4 hidden lg:table-cell">Created Date</th>
                  <th className="py-3 px-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-surface-container-low transition-colors">
                    <td className="py-3 px-3 sm:px-4 font-medium text-on-surface">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                          {u.name ? u.name[0].toUpperCase() : 'U'}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="truncate">{u.name}</span>
                          <span className="md:hidden text-[11px] font-mono text-secondary truncate max-w-[45vw]">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-secondary hidden md:table-cell">{u.email}</td>
                    <td className="py-3 px-3 sm:px-4">
                      <select
                        aria-label={`Role for ${u.name}`}
                        value={u.role || 'analyst'}
                        onChange={(e) => handleChangeRole(u._id, e.target.value)}
                        className="h-9 sm:h-8 px-2 max-w-[9rem] bg-surface-container border border-outline-variant text-xs outline-none focus:border-primary font-medium"
                      >
                        {roles.map((r) => (
                          <option key={r.name} value={r.name}>{r.displayName}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          u.isActive === false
                            ? 'bg-secondary-container text-secondary'
                            : 'bg-tertiary-container text-on-tertiary-container'
                        }`}
                      >
                        {u.isActive === false ? 'Inactive' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-secondary font-mono hidden lg:table-cell">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-right">
                      {currentUser && currentUser.id !== u._id && (
                        <button
                          onClick={() => handleDeleteUser(u._id, u.name)}
                          className="text-secondary hover:text-error transition-colors p-1.5"
                          title="Delete user"
                          aria-label={`Delete user ${u.name}`}
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!loading && users.length < total && (
        <div className="flex justify-center mt-6">
          <button
            onClick={() => loadUsers(page + 1)}
            disabled={loadingMore}
            className="h-10 px-5 bg-surface-container border border-outline-variant text-xs font-semibold hover:bg-surface-container-high w-full sm:w-auto"
          >
            {loadingMore ? 'Loading...' : `Load more (${users.length} of ${total})`}
          </button>
        </div>
      )}

      {showModal && (
        <Modal title="Provision New User" onClose={closeModal}>
          <form onSubmit={handleCreateUser} className="flex flex-col gap-4 text-xs">
            <div>
              <label htmlFor="userName" className="block font-medium text-on-surface mb-1">Full Name *</label>
              <input
                id="userName"
                type="text"
                required
                placeholder="e.g. David Miller"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none focus:border-primary"
                value={formData.name}
                onChange={updateForm('name')}
              />
            </div>

            <div>
              <label htmlFor="userEmail" className="block font-medium text-on-surface mb-1">Email Address *</label>
              <input
                id="userEmail"
                type="email"
                required
                placeholder="e.g. david@acmereporting.io"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none focus:border-primary"
                value={formData.email}
                onChange={updateForm('email')}
              />
            </div>

            <div>
              <label htmlFor="userPassword" className="block font-medium text-on-surface mb-1">Temporary Password *</label>
              <input
                id="userPassword"
                type="password"
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none focus:border-primary font-mono"
                value={formData.password}
                onChange={updateForm('password')}
              />
            </div>

            <div>
              <label htmlFor="userRole" className="block font-medium text-on-surface mb-1">Assigned Security Role *</label>
              <select
                id="userRole"
                value={formData.role}
                onChange={updateForm('role')}
                className="w-full h-10 sm:h-9 px-2.5 bg-surface-container border border-outline-variant outline-none"
              >
                {roles.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.displayName} ({r.name})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant mt-2">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2.5 bg-surface-container text-secondary font-semibold hover:text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2.5 bg-primary text-on-primary font-semibold hover:bg-on-primary-fixed-variant"
              >
                {creating ? 'Saving...' : 'Create User'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
