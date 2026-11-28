const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { corsOrigins, trustProxy } = require('./config/env');
const { protect } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const connectDB = require('./config/db');
const { seedDefaultRoles } = require('./config/roles');

// Serverless platforms (e.g. Vercel) import this app without running server.js,
// so the database connection is opened lazily on the first request and reused
// by later requests handled by the same warm instance.
let dbReady = null;
const ensureDb = async (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  if (!dbReady) {
    dbReady = connectDB().then(async (connected) => {
      if (!connected) throw new Error('Database unavailable');
      await seedDefaultRoles().catch((err) => console.error('Failed to seed default roles:', err.message));
    });
    dbReady.catch(() => {
      dbReady = null; // allow the next request to retry
    });
  }
  try {
    await dbReady;
    next();
  } catch {
    res.status(503).json({ message: 'Database unavailable, please try again shortly' });
  }
};

const app = express();

app.set('trust proxy', trustProxy);
app.use(helmet());
app.use(compression()); // gzip JSON responses -> much smaller payloads on mobile networks
app.use(cors({ origin: corsOrigins, exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Limit'] }));
app.use(express.json({ limit: '100kb' }));

// Basic abuse protection. The default store is in-memory (per instance);
// use a shared store (e.g. rate-limit-redis) when running multiple instances.
// Rate limiting is disabled under NODE_ENV=test so the automated suite isn't throttled.
const skipInTest = () => process.env.NODE_ENV === 'test';
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: skipInTest
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: skipInTest,
  message: { message: 'Too many authentication attempts, please try again later' }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Enterprise Analytics BI API', timestamp: new Date().toISOString() });
});

app.use('/api', apiLimiter);
app.use('/api', ensureDb);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Public (login/register) + token-protected (/me) auth routes
app.use('/api/auth', require('./routes/authRoutes'));

// Everything below requires a valid JWT
app.use('/api/reports', protect, require('./routes/reportRoutes'));
app.use('/api/activities', protect, require('./routes/activityRoutes'));
app.use('/api/roles', protect, require('./routes/roleRoutes'));
app.use('/api/users', protect, require('./routes/userRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
