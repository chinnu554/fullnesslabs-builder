import './helpers/testEnv.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import {
  clearTestDatabase,
  setupTestDatabase,
  teardownTestDatabase,
} from './helpers/testSetup.js';

async function registerAndLogin(name, email) {
  await request(app).post('/api/v1/auth/register').send({
    name,
    email,
    password: 'StrongPassword123',
  });
  const loginRes = await request(app).post('/api/v1/auth/login').send({
    email,
    password: 'StrongPassword123',
  });
  return loginRes.body.data.accessToken;
}

describe('Media Validation, Security & Error Handling', () => {
  before(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  after(async () => {
    await teardownTestDatabase();
  });

  it('returns consistent 404 JSON format for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
  });

  it('returns structured 400 validation errors for invalid payloads', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'E',
      email: 'not-an-email',
      password: 'weak',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Validation failed');
    assert.ok(res.body.errors.length >= 2);
  });

  it('sanitizes MongoDB operator keys from request payloads', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: { $gt: '' },
        password: 'StrongPassword123',
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('blocks disallowed CORS origins', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://malicious.example.com');

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('rejects media uploads with spoofed magic bytes or unsupported MIME types', async () => {
    const token = await registerAndLogin('Eswar', 'eswar@example.com');

    await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${token}`)
      .send({ username: 'eswar', personalInfo: { name: 'Eswar' } });

    // Spoofed PNG (contains plain text instead of PNG magic header)
    const spoofedRes = await request(app)
      .post('/api/v1/media/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('image', Buffer.from('not-really-a-png-file-contents'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });

    assert.equal(spoofedRes.status, 400);
    assert.equal(spoofedRes.body.success, false);

    // Unsupported MIME type
    const unsupportedRes = await request(app)
      .post('/api/v1/media/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('image', Buffer.from('<svg></svg>'), {
        filename: 'icon.svg',
        contentType: 'image/svg+xml',
      });

    assert.equal(unsupportedRes.status, 400);
  });
});
