const Role = require('../models/Role');
const TTLCache = require('../utils/ttlCache');

const ALL_PERMISSIONS = {
  viewDashboard: true,
  exportDashboardBrief: true,
  viewReports: true,
  createReports: true,
  deleteReports: true,
  exportReports: true,
  viewAnalytics: true,
  viewActivityLog: true,
  manageRoles: true,
  manageUsers: true
};

const DEFAULT_ROLES = [
  {
    name: 'admin',
    displayName: 'Administrator',
    description: 'Full system privileges including role and user administration.',
    isSystem: true,
    permissions: ALL_PERMISSIONS
  },
  {
    name: 'analyst',
    displayName: 'Business Analyst',
    description: 'Access to view and generate reports and analytics.',
    isSystem: true,
    permissions: {
      viewDashboard: true,
      exportDashboardBrief: true,
      viewReports: true,
      createReports: true,
      deleteReports: false,
      exportReports: true,
      viewAnalytics: true,
      viewActivityLog: false,
      manageRoles: false,
      manageUsers: false
    }
  },
  {
    name: 'viewer',
    displayName: 'Read-Only Viewer',
    description: 'Read-only access to the dashboard and finalized reports.',
    isSystem: true,
    permissions: {
      viewDashboard: true,
      exportDashboardBrief: false,
      viewReports: true,
      createReports: false,
      deleteReports: false,
      exportReports: false,
      viewAnalytics: false,
      viewActivityLog: false,
      manageRoles: false,
      manageUsers: false
    }
  }
];

/** Roles a user may pick for themselves at self-registration (never admin). */
const SELF_REGISTER_ROLES = ['analyst', 'viewer'];

/** Seeds the default roles once at startup (previously ran on every GET /api/roles). */
const seedDefaultRoles = async () => {
  const count = await Role.estimatedDocumentCount();
  if (count === 0) {
    await Role.insertMany(DEFAULT_ROLES);
  }
};

const permissionCache = new TTLCache({ ttlMs: 60000, maxEntries: 500 });

/** Returns the permission map for a role name, cached for 60s. */
const getRolePermissions = async (roleName) => {
  if (roleName === 'admin') return ALL_PERMISSIONS;
  const cached = permissionCache.get(roleName);
  if (cached) return cached;

  const roleDoc = await Role.findOne({ name: roleName }).select('permissions').lean();
  const permissions = roleDoc ? roleDoc.permissions : {};
  permissionCache.set(roleName, permissions);
  return permissions;
};

const invalidateRoleCache = (roleName) => {
  if (roleName) permissionCache.delete(roleName);
  else permissionCache.clear();
};

module.exports = {
  ALL_PERMISSIONS,
  DEFAULT_ROLES,
  SELF_REGISTER_ROLES,
  seedDefaultRoles,
  getRolePermissions,
  invalidateRoleCache
};
