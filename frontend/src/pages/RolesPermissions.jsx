import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import Modal from '../components/Modal';
import PageLoader from '../components/PageLoader';

const permissionGroups = [
  {
    category: 'Dashboard Functions',
    icon: 'dashboard',
    items: [
      { key: 'viewDashboard', label: 'View Executive Dashboard', desc: 'Can access and view executive KPIs & recent activity' },
      { key: 'exportDashboardBrief', label: 'Export Dashboard Brief', desc: 'Can download executive summaries and aggregated briefings' }
    ]
  },
  {
    category: 'Reports Management Functions',
    icon: 'description',
    items: [
      { key: 'viewReports', label: 'View Reports List', desc: 'Can search, filter, and view enterprise reports' },
      { key: 'createReports', label: 'Generate / Create Reports', desc: 'Can define and save new reports to the database' },
      { key: 'deleteReports', label: 'Delete Reports', desc: 'Can permanently remove reports from the repository' },
      { key: 'exportReports', label: 'Export Reports Data', desc: 'Can export raw data tables into CSV and JSON files' }
    ]
  },
  {
    category: 'Telemetry & Analytics Functions',
    icon: 'bar_chart',
    items: [
      { key: 'viewAnalytics', label: 'View Analytics Deep Dive', desc: 'Can view service health, latency percentiles, and resource telemetry' }
    ]
  },
  {
    category: 'Audit & Governance Functions',
    icon: 'history',
    items: [
      { key: 'viewActivityLog', label: 'View Activity Log & Audit Trail', desc: 'Can inspect immutable access logs and user action history' }
    ]
  },
  {
    category: 'Administration & Security Functions',
    icon: 'admin_panel_settings',
    items: [
      { key: 'manageRoles', label: 'Manage Roles & Permissions', desc: 'Can create roles and toggle feature permissions across roles' },
      { key: 'manageUsers', label: 'Manage Users', desc: 'Can provision new users, assign roles, and revoke accounts' }
    ]
  }
];

export default function RolesPermissions() {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDisplay, setNewRoleDisplay] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchRoles = useCallback(async () => {
    try {
      const { data } = await apiFetch('/api/roles');
      setRoles(data);
      // Keep the current selection (refreshed) or fall back to the first role.
      setSelectedRole((prev) => (prev && data.find((r) => r._id === prev._id)) || data[0] || null);
    } catch (err) {
      console.error('Failed to load roles:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  useEffect(() => {
    if (!saveStatus) return undefined;
    const id = setTimeout(() => setSaveStatus(''), 3000);
    return () => clearTimeout(id);
  }, [saveStatus]);

  const handleTogglePermission = (key) => {
    setSelectedRole((prev) =>
      prev && { ...prev, permissions: { ...prev.permissions, [key]: !(prev.permissions && prev.permissions[key]) } }
    );
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setSaving(true);
    setSaveStatus('');
    try {
      const { data: updated } = await apiFetch(`/api/roles/${selectedRole._id}/permissions`, {
        method: 'PUT',
        body: { permissions: selectedRole.permissions }
      });
      setSelectedRole(updated);
      setRoles((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      setSaveStatus('Permissions saved successfully!');
    } catch (err) {
      alert(`Failed to save: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const closeCreateModal = useCallback(() => setShowCreateModal(false), []);

  const handleCreateRole = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch('/api/roles', {
        method: 'POST',
        body: {
          name: newRoleName,
          displayName: newRoleDisplay,
          description: newRoleDesc,
          permissions: { viewDashboard: true, viewReports: true }
        }
      });
      setShowCreateModal(false);
      setNewRoleName('');
      setNewRoleDisplay('');
      setNewRoleDesc('');
      fetchRoles();
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-on-surface tracking-tight">Roles & Permissions Governance</h1>
          <p className="text-xs text-secondary">
            Configure system access control • Enable or disable specific functionality per role
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="h-10 px-4 bg-primary text-on-primary flex items-center justify-center gap-2 text-xs font-semibold hover:bg-on-primary-fixed-variant transition-colors w-full sm:w-auto shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">add_moderator</span>
          <span>Create New Role</span>
        </button>
      </div>

      {loading ? (
        <PageLoader label="Loading roles & access matrix..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          {/* Left Column: Roles Selector List */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <span className="text-xs font-semibold uppercase text-secondary tracking-wider font-label">
              Available Security Roles ({roles.length})
            </span>

            <div className="bg-surface border border-outline-variant divide-y divide-outline-variant shadow-sm">
              {roles.map((r) => {
                const isSelected = selectedRole && selectedRole._id === r._id;
                return (
                  <button
                    type="button"
                    key={r._id}
                    onClick={() => setSelectedRole(r)}
                    aria-pressed={isSelected}
                    className={`w-full text-left p-4 transition-colors ${
                      isSelected ? 'bg-primary-container/40 border-l-4 border-primary' : 'hover:bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-on-surface">{r.displayName}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          r.isSystem
                            ? 'bg-secondary-container text-secondary'
                            : 'bg-tertiary-container text-on-tertiary-container'
                        }`}
                      >
                        {r.isSystem ? 'System' : 'Custom'}
                      </span>
                    </div>
                    <p className="text-xs text-secondary line-clamp-2">{r.description || `Identifier: ${r.name}`}</p>
                    <span className="text-[10px] font-mono text-primary font-semibold mt-1 inline-block">role: {r.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Feature Toggles Matrix for Selected Role */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {selectedRole && (
              <div className="bg-surface border border-outline-variant p-4 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-outline-variant gap-3 mb-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <h2 className="text-base sm:text-lg font-semibold text-on-surface">
                        {selectedRole.displayName} Permissions
                      </h2>
                      <span className="text-xs font-mono text-secondary">[{selectedRole.name}]</span>
                    </div>
                    <p className="text-xs text-secondary mt-0.5">
                      Toggle functions below to grant or revoke features for this role.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {saveStatus && (
                      <span className="text-xs font-medium text-tertiary font-mono" role="status">
                        {saveStatus}
                      </span>
                    )}
                    <button
                      onClick={handleSavePermissions}
                      disabled={saving}
                      className="h-10 sm:h-9 px-4 bg-primary text-on-primary text-xs font-semibold hover:bg-on-primary-fixed-variant transition-colors flex items-center justify-center gap-1.5 w-full sm:w-auto"
                    >
                      <span className="material-symbols-outlined text-[16px]">save</span>
                      <span>{saving ? 'Saving...' : 'Save Permissions'}</span>
                    </button>
                  </div>
                </div>

                {/* Permissions Category Groups */}
                <div className="flex flex-col gap-4 sm:gap-6">
                  {permissionGroups.map((group) => (
                    <div key={group.category} className="bg-surface-container-low p-3 sm:p-4 border border-outline-variant">
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-outline-variant">
                        <span className="material-symbols-outlined text-primary text-[18px]">{group.icon}</span>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface">{group.category}</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {group.items.map((perm) => {
                          const isEnabled = !!(selectedRole.permissions && selectedRole.permissions[perm.key]);
                          return (
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isEnabled}
                              key={perm.key}
                              onClick={() => handleTogglePermission(perm.key)}
                              className={`text-left p-3 border transition-colors flex items-start justify-between gap-3 ${
                                isEnabled
                                  ? 'bg-surface border-primary/40'
                                  : 'bg-surface/50 border-outline-variant/60 opacity-70 hover:opacity-100'
                              }`}
                            >
                              <span className="flex flex-col pr-2">
                                <span className={`text-xs font-semibold ${isEnabled ? 'text-on-surface' : 'text-secondary'}`}>
                                  {perm.label}
                                </span>
                                <span className="text-[11px] text-secondary mt-0.5 leading-snug">{perm.desc}</span>
                              </span>

                              <span
                                className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors flex-shrink-0 mt-0.5 ${
                                  isEnabled ? 'bg-primary' : 'bg-outline-variant'
                                }`}
                              >
                                <span
                                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                                    isEnabled ? 'translate-x-4' : 'translate-x-0'
                                  }`}
                                />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showCreateModal && (
        <Modal title="Create Custom Security Role" onClose={closeCreateModal}>
          <form onSubmit={handleCreateRole} className="flex flex-col gap-4 text-xs">
            <div>
              <label htmlFor="roleDisplay" className="block font-medium text-on-surface mb-1">Display Name *</label>
              <input
                id="roleDisplay"
                type="text"
                required
                placeholder="e.g. Compliance Officer"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none focus:border-primary"
                value={newRoleDisplay}
                onChange={(e) => {
                  setNewRoleDisplay(e.target.value);
                  if (!newRoleName) {
                    setNewRoleName(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                  }
                }}
              />
            </div>

            <div>
              <label htmlFor="roleName" className="block font-medium text-on-surface mb-1">Role Identifier (Code) *</label>
              <input
                id="roleName"
                type="text"
                required
                placeholder="e.g. compliance-officer"
                className="w-full h-10 sm:h-9 px-3 bg-surface-container border border-outline-variant outline-none focus:border-primary font-mono"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="roleDesc" className="block font-medium text-on-surface mb-1">Description</label>
              <textarea
                id="roleDesc"
                rows="2"
                placeholder="Responsibilities and purpose of this role..."
                className="w-full p-2.5 bg-surface-container border border-outline-variant outline-none focus:border-primary"
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant mt-2">
              <button
                type="button"
                onClick={closeCreateModal}
                className="px-4 py-2.5 bg-surface-container text-secondary font-semibold hover:text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2.5 bg-primary text-on-primary font-semibold hover:bg-on-primary-fixed-variant"
              >
                {creating ? 'Creating...' : 'Create Role'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
