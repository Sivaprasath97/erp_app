const express = require('express');
const Role = require('../models/Role');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { requirePermission } = require('../middleware/auth');
const { invalidateRoleCache } = require('../config/roles');
const { asyncHandler, httpError } = require('../utils/http');

const router = express.Router();

// GET /api/roles - List all roles (also needed by the user-management screen)
router.get('/', requirePermission('manageRoles', 'manageUsers'), asyncHandler(async (req, res) => {
  const roles = await Role.find().sort({ createdAt: 1 }).lean();
  res.json(roles);
}));

// POST /api/roles - Create new custom role
router.post('/', requirePermission('manageRoles'), asyncHandler(async (req, res) => {
  const { name, displayName, description, permissions } = req.body;
  if (!name || !displayName) {
    throw httpError(400, 'Role identifier and display name are required');
  }

  const normalizedName = String(name).toLowerCase().trim().replace(/\s+/g, '-');
  if (await Role.exists({ name: normalizedName })) {
    throw httpError(400, 'A role with this name already exists');
  }

  const saved = await Role.create({
    name: normalizedName,
    displayName,
    description: description || '',
    isSystem: false,
    permissions: permissions || {}
  });

  Activity.log({
    userId: req.user.id,
    activityType: 'ROLE_CREATED',
    description: `New security role "${saved.displayName}" (${saved.name}) created.`
  });

  res.status(201).json(saved);
}));

// PUT /api/roles/:id/permissions - Enable / disable specific permissions for role
router.put('/:id/permissions', requirePermission('manageRoles'), asyncHandler(async (req, res) => {
  const { permissions, displayName, description } = req.body;
  const role = await Role.findById(req.params.id);
  if (!role) throw httpError(404, 'Role not found');

  if (permissions) {
    role.permissions = { ...role.permissions.toObject(), ...permissions };
  }
  if (displayName) role.displayName = displayName;
  if (description !== undefined) role.description = description;

  const updated = await role.save();
  invalidateRoleCache(updated.name);

  Activity.log({
    userId: req.user.id,
    activityType: 'ROLE_UPDATED',
    description: `Permissions updated for role "${role.displayName}".`
  });

  res.json(updated);
}));

// DELETE /api/roles/:id - Delete custom role (cannot delete isSystem roles)
router.delete('/:id', requirePermission('manageRoles'), asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) throw httpError(404, 'Role not found');
  if (role.isSystem) {
    throw httpError(400, 'System default roles (admin, analyst, viewer) cannot be deleted');
  }
  if (await User.exists({ role: role.name })) {
    throw httpError(400, 'This role is still assigned to users. Reassign them first.');
  }

  await role.deleteOne();
  invalidateRoleCache(role.name);

  Activity.log({
    userId: req.user.id,
    activityType: 'ROLE_DELETED',
    description: `Security role "${role.displayName}" (${role.name}) deleted.`
  });

  res.json({ message: 'Role deleted successfully' });
}));

module.exports = router;
