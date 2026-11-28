require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const DEV_JWT_SECRET = 'dev_only_insecure_jwt_secret_change_me';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

module.exports = {
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  mongoMaxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE) || 20,
  jwtSecret: process.env.JWT_SECRET || DEV_JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  // Number of reverse proxies in front of the app (needed for correct client IPs / rate limiting)
  trustProxy: Number(process.env.TRUST_PROXY) || 0
};
