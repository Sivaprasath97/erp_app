const express = require('express');
const User = require('../models/User');
const Role = require('../models/Role');
const Activity = require('../models/Activity');
const { requirePermission, invalidateUserCache } = require('../middleware/auth');
const { asyncHandler, httpError, parsePagination, sendPage } = require('../utils/http');

const router = express.Router();

router.use(requirePermission('manageUsers'));

const USER_LIST_FIELDS = 'name email role isActive createdAt';

// GET /api/users?page=&limit= - List users (paginated, without password hashes)
router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50 });
  const [items, total] = await Promise.all([
    User.find().select(USER_LIST_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.estimatedDocumentCount()
  ]);
  sendPage(res, items, { total, page, limit });
}));

// POST /api/users - Create user directly by Admin
router.post('/', asyncHandler(async (req, res) => {
  const { name, password, role } = req.body;
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!name || !email || !password) {
    throw httpError(400, 'Name, email, and password are required');
  }

  if (await User.exists({ email })) {
    throw httpError(400, 'A user with this email already exists');
  }

  const assignedRole = (await Role.exists({ name: role || 'analyst' })) ? (role || 'analyst') : 'analyst';
  const saved = await User.create({ name, email, password, role: assignedRole, isActive: true });

  Activity.log({
    userId: req.user.id,
    activityType: 'USER_CREATED',
    description: `User "${saved.name}" (${saved.email}) created by administrator with role [${saved.role}].`
  });

  res.status(201).json({
    _id: saved._id,
    name: saved.name,
    email: saved.email,
    role: saved.role,
    isActive: saved.isActive,
    createdAt: saved.createdAt
  });
}));

// PUT /api/users/:id/role - Update user's assigned role
router.put('/:id/role', asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!role || !(await Role.exists({ name: role }))) {
    throw httpError(400, 'Unknown role');
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('name role').lean();
  if (!user) throw httpError(404, 'User not found');
  invalidateUserCache(user._id);

  Activity.log({
    userId: req.user.id,
    activityType: 'USER_UPDATED',
    description: `Role for user "${user.name}" changed to [${role}].`
  });

  res.json({ message: 'User role updated', user });
}));

// DELETE /api/users/:id - Delete user
router.delete('/:id', asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    throw httpError(400, 'You cannot delete your own account');
  }

  const deleted = await User.findByIdAndDelete(req.params.id).select('name email').lean();
  if (!deleted) throw httpError(404, 'User not found');
  invalidateUserCache(deleted._id);

  Activity.log({
    userId: req.user.id,
    activityType: 'USER_DELETED',
    description: `User "${deleted.name}" (${deleted.email}) was removed.`
  });

  res.json({ message: 'User removed successfully' });
}));

module.exports = router;
