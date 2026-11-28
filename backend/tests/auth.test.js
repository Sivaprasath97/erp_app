/**
 * Phase 0 - Authentication & authorization test suite.
 *
 * Runs against an in-memory MongoDB (mongodb-memory-server), so it never
 * touches a real database and needs no credentials.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_only_jwt_secret';
process.env.JWT_EXPIRES_IN = '1h';

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../src/app');
const User = require('../src/models/User');
const { seedDefaultRoles } = require('../src/config/roles');

let mongod;

const PASSWORD = 'Password123!';

const register = (body) => request(app).post('/api/auth/register').send(body);
const login = (email, password = PASSWORD) => request(app).post('/api/auth/login').send({ email, password });

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedDefaultRoles();
  await User.create({ name: 'Admin User', email: 'admin@test.io', password: PASSWORD, role: 'admin' });
  await User.create({ name: 'Viewer User', email: 'viewer@test.io', password: PASSWORD, role: 'viewer' });
  await User.create({ name: 'Inactive User', email: 'inactive@test.io', password: PASSWORD, role: 'analyst', isActive: false });
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Health', () => {
  test('GET /api/health is public', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });
});

describe('POST /api/auth/register', () => {
  test('creates an analyst account and returns a token', async () => {
    const res = await register({ name: 'New Analyst', email: 'New.Analyst@Test.io', password: PASSWORD });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'new.analyst@test.io');
    assert.equal(res.body.user.role, 'analyst');
    assert.equal(res.body.user.permissions.createReports, true);
    assert.equal(res.body.user.password, undefined);
  });

  test('stores the password hashed, never in plain text', async () => {
    const user = await User.findOne({ email: 'new.analyst@test.io' }).lean();
    assert.notEqual(user.password, PASSWORD);
    assert.match(user.password, /^\$2[aby]\$/);
  });

  test('cannot self-assign the admin role', async () => {
    const res = await register({ name: 'Sneaky', email: 'sneaky@test.io', password: PASSWORD, role: 'admin' });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'analyst');
  });

  test('may choose the viewer role', async () => {
    const res = await register({ name: 'Reader', email: 'reader@test.io', password: PASSWORD, role: 'viewer' });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'viewer');
  });

  test('rejects a duplicate email (case-insensitive)', async () => {
    const res = await register({ name: 'Dup', email: 'ADMIN@test.io', password: PASSWORD });
    assert.equal(res.status, 400);
  });

  test('rejects missing fields', async () => {
    const res = await register({ email: 'x@test.io' });
    assert.equal(res.status, 400);
  });

  test('rejects a password shorter than 6 characters', async () => {
    const res = await register({ name: 'Short', email: 'short@test.io', password: '123' });
    assert.equal(res.status, 400);
  });
});

describe('POST /api/auth/login', () => {
  test('succeeds with valid credentials and mixed-case email', async () => {
    const res = await login('Admin@Test.IO');
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'admin');
    assert.equal(res.body.user.permissions.manageUsers, true);
  });

  test('issues a token signed with the configured secret', async () => {
    const res = await login('admin@test.io');
    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    assert.equal(decoded.email, 'admin@test.io');
  });

  test('fails with a wrong password, without revealing which field was wrong', async () => {
    const res = await login('admin@test.io', 'wrong-password');
    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Invalid email or password');
  });

  test('fails for an unknown email with the same message', async () => {
    const res = await login('nobody@test.io');
    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Invalid email or password');
  });

  test('blocks deactivated accounts', async () => {
    const res = await login('inactive@test.io');
    assert.equal(res.status, 403);
  });

  test('rejects missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    assert.equal(res.status, 400);
  });
});

describe('GET /api/auth/me & token validation', () => {
  test('returns the current user for a valid token', async () => {
    const { body } = await login('viewer@test.io');
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${body.token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, 'viewer@test.io');
    assert.equal(res.body.user.permissions.manageUsers, false);
  });

  test('rejects a missing token', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  test('rejects a malformed token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-jwt');
    assert.equal(res.status, 401);
  });

  test('rejects a token signed with a different secret', async () => {
    const user = await User.findOne({ email: 'admin@test.io' });
    const forged = jwt.sign({ id: user._id, role: 'admin' }, 'some-other-secret');
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${forged}`);
    assert.equal(res.status, 401);
  });

  test('rejects an expired token', async () => {
    const user = await User.findOne({ email: 'admin@test.io' });
    const expired = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
    assert.equal(res.status, 401);
  });
});

describe('Route protection & permissions (RBAC)', () => {
  const protectedRoutes = ['/api/reports', '/api/reports/stats', '/api/users', '/api/roles', '/api/activities'];

  for (const path of protectedRoutes) {
    test(`GET ${path} requires authentication`, async () => {
      const res = await request(app).get(path);
      assert.equal(res.status, 401);
    });
  }

  test('viewer is forbidden from admin endpoints', async () => {
    const { body } = await login('viewer@test.io');
    const auth = `Bearer ${body.token}`;
    assert.equal((await request(app).get('/api/users').set('Authorization', auth)).status, 403);
    assert.equal((await request(app).post('/api/roles').set('Authorization', auth).send({ name: 'x', displayName: 'X' })).status, 403);
    assert.equal((await request(app).post('/api/reports').set('Authorization', auth).send({ reportName: 'x', category: 'Sales' })).status, 403);
  });

  test('viewer can read the dashboard and reports', async () => {
    const { body } = await login('viewer@test.io');
    const auth = `Bearer ${body.token}`;
    assert.equal((await request(app).get('/api/reports').set('Authorization', auth)).status, 200);
    assert.equal((await request(app).get('/api/reports/stats').set('Authorization', auth)).status, 200);
  });

  test('admin can list users, without password hashes', async () => {
    const { body } = await login('admin@test.io');
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${body.token}`);
    assert.equal(res.status, 200);
    assert.ok(Number(res.headers['x-total-count']) >= 3);
    assert.ok(res.body.every((u) => u.password === undefined));
  });

  test('a deleted user’s token stops working', async () => {
    const admin = await login('admin@test.io');
    await register({ name: 'Temp', email: 'temp@test.io', password: PASSWORD });
    const temp = await login('temp@test.io');
    const meBefore = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${temp.body.token}`);
    assert.equal(meBefore.status, 200);

    const del = await request(app)
      .delete(`/api/users/${temp.body.user.id}`)
      .set('Authorization', `Bearer ${admin.body.token}`);
    assert.equal(del.status, 200);

    const meAfter = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${temp.body.token}`);
    assert.equal(meAfter.status, 401);
  });

  test('admin cannot delete their own account', async () => {
    const { body } = await login('admin@test.io');
    const res = await request(app).delete(`/api/users/${body.user.id}`).set('Authorization', `Bearer ${body.token}`);
    assert.equal(res.status, 400);
  });
});
