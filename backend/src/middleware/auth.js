const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret } = require('../config/env');
const { getRolePermissions } = require('../config/roles');
const TTLCache = require('../utils/ttlCache');
const { httpError } = require('../utils/http');

// Caches { id, name, email, role, isActive } per user id so authenticated
// requests don't each need a User lookup.
const userCache = new TTLCache({ ttlMs: 60000, maxEntries: 10000 });

const invalidateUserCache = (userId) => userCache.delete(String(userId));

const loadAuthUser = async (userId) => {
  const key = String(userId);
  const cached = userCache.get(key);
  if (cached) return cached;

  const user = await User.findById(userId).select('name email role isActive').lean();
  if (!user) return null;
  const authUser = { id: key, name: user.name, email: user.email, role: user.role, isActive: user.isActive };
  userCache.set(key, authUser);
  return authUser;
};

/** Verifies the Bearer token and attaches req.user (with permissions). */
const protect = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) throw httpError(401, 'Authorization token missing or invalid');

    let decoded;
    try {
      decoded = jwt.verify(header.slice(7), jwtSecret);
    } catch {
      throw httpError(401, 'Token invalid or expired');
    }

    const user = await loadAuthUser(decoded.id);
    if (!user || user.isActive === false) throw httpError(401, 'User not found or inactive');

    req.user = { ...user, permissions: await getRolePermissions(user.role) };
    next();
  } catch (err) {
    next(err);
  }
};

/** Allows the request when the user has at least one of the given permissions. */
const requirePermission = (...perms) => (req, _res, next) => {
  const granted = req.user && perms.some((p) => req.user.permissions && req.user.permissions[p]);
  if (!granted) return next(httpError(403, 'You do not have permission to perform this action'));
  next();
};

module.exports = { protect, requirePermission, invalidateUserCache };
