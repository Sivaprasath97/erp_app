const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { jwtSecret, jwtExpiresIn } = require('../config/env');
const { getRolePermissions, SELF_REGISTER_ROLES } = require('../config/roles');
const { protect } = require('../middleware/auth');
const { asyncHandler, httpError } = require('../utils/http');

const router = express.Router();

const signToken = (user) =>
  jwt.sign({ id: user._id, email: user.email, role: user.role, name: user.name }, jwtSecret, {
    expiresIn: jwtExpiresIn
  });

const toAuthUser = (user, permissions) => ({
  id: user._id || user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  permissions
});

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { name, password, role } = req.body;
  const email = normalizeEmail(req.body.email);
  if (!name || !email || !password) {
    throw httpError(400, 'Name, email, and password are required');
  }

  if (await User.exists({ email })) {
    throw httpError(400, 'An account with this email already exists');
  }

  // Self-registration can never grant admin; admins are provisioned via /api/users.
  const assignedRole = SELF_REGISTER_ROLES.includes(role) ? role : 'analyst';
  const user = await User.create({ name, email, password, role: assignedRole });
  const permissions = await getRolePermissions(user.role);

  Activity.log({
    userId: user._id,
    activityType: 'REGISTER',
    description: `New user account registered: ${user.name} (${user.email})`
  });

  res.status(201).json({
    message: 'Registration successful',
    token: signToken(user),
    user: toAuthUser(user, permissions)
  });
}));

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const { password } = req.body;
  const email = normalizeEmail(req.body.email);
  if (!email || !password) {
    throw httpError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email });
  // Same message for unknown email and wrong password: don't reveal which accounts exist.
  if (!user || !(await user.comparePassword(password))) {
    throw httpError(401, 'Invalid email or password');
  }
  if (user.isActive === false) {
    throw httpError(403, 'This account has been deactivated');
  }

  const permissions = await getRolePermissions(user.role);

  Activity.log({
    userId: user._id,
    activityType: 'LOGIN',
    description: `User ${user.name} (${user.email}) signed in successfully.`
  });

  res.json({
    message: 'Login successful',
    token: signToken(user),
    user: toAuthUser(user, permissions)
  });
}));

// GET /api/auth/me (verify token & return fresh permissions)
router.get('/me', protect, (req, res) => {
  res.json({ user: toAuthUser(req.user, req.user.permissions) });
});

module.exports = router;
