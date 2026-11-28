import './helpers/testEnv.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import Session from '../src/modules/auth/session.model.js';
import {
  clearTestDatabase,
  setupTestDatabase,
  teardownTestDatabase,
} from './helpers/testSetup.js';

describe('Health Check & Authentication Module', () => {
  before(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  after(async () => {
    await teardownTestDatabase();
  });

  it('GET /api/v1/health returns healthy API and database status', async () => {
    const res = await request(app).get('/api/v1/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.database, 'connected');
  });

  it('registers a user, normalizes email, and never exposes passwordHash', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Eswar',
      email: '  ESWAR@Example.COM  ',
      password: 'StrongPassword123',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'eswar@example.com');
    assert.equal(res.body.data.user.role, 'user');
    assert.equal(res.body.data.user.passwordHash, undefined);
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Eswar',
      email: 'eswar@example.com',
      password: 'StrongPassword123',
    });

    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Eswar Two',
      email: 'ESWAR@example.com',
      password: 'StrongPassword123',
    });

    assert.equal(dup.status, 409);
    assert.equal(dup.body.success, false);
  });

  it('logs in, sets httpOnly cookies, creates hashed session, and fetches /auth/me', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Eswar',
      email: 'eswar@example.com',
      password: 'StrongPassword123',
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'eswar@example.com',
      password: 'StrongPassword123',
    });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);
    assert.ok(loginRes.body.data.accessToken);
    assert.ok(loginRes.body.data.csrfToken);
    assert.equal(loginRes.body.data.user.passwordHash, undefined);

    const setCookies = loginRes.headers['set-cookie'] || [];
    assert.ok(setCookies.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly')));
    assert.ok(setCookies.some((c) => c.startsWith('accessToken=') && c.includes('HttpOnly')));

    const sessionCount = await Session.countDocuments();
    assert.equal(sessionCount, 1);

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`);

    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, 'eswar@example.com');
    assert.equal(meRes.body.data.user.passwordHash, undefined);
  });

  it('rotates refresh token, enforces CSRF on cookie refresh, and prevents reuse after logout', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Eswar',
      email: 'eswar@example.com',
      password: 'StrongPassword123',
    });

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/login').send({
      email: 'eswar@example.com',
      password: 'StrongPassword123',
    });

    const csrfToken = loginRes.body.data.csrfToken;
    const initialCookies = loginRes.headers['set-cookie'];

    // Missing CSRF header should fail with 403
    const csrfFail = await agent.post('/api/v1/auth/refresh');
    assert.equal(csrfFail.status, 403);

    // Valid refresh rotates token
    const refreshRes = await agent
      .post('/api/v1/auth/refresh')
      .set('X-CSRF-Token', csrfToken);

    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.data.accessToken);

    // Reusing old refresh token triggers reuse detection and fails with 401
    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', initialCookies)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(reuseRes.status, 401);

    // Login again, logout, and verify refresh token cannot be used after logout
    const login2 = await agent.post('/api/v1/auth/login').send({
      email: 'eswar@example.com',
      password: 'StrongPassword123',
    });
    const cookies2 = login2.headers['set-cookie'];
    const csrf2 = login2.body.data.csrfToken;

    const logoutRes = await agent
      .post('/api/v1/auth/logout')
      .set('X-CSRF-Token', csrf2);
    assert.equal(logoutRes.status, 200);

    const postLogoutRefresh = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookies2)
      .set('X-CSRF-Token', csrf2);
    assert.equal(postLogoutRefresh.status, 401);
  });

  it('rejects unauthenticated access to /auth/me and enforces admin role on /users', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);

    await request(app).post('/api/v1/auth/register').send({
      name: 'Standard User',
      email: 'user@example.com',
      password: 'StrongPassword123',
    });
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'user@example.com',
      password: 'StrongPassword123',
    });

    const usersRes = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`);
    assert.equal(usersRes.status, 403);
  });
});
