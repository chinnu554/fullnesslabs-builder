import './helpers/testEnv.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { seedDefaultTemplates } from '../src/modules/templates/templates.service.js';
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

describe('Templates, Publishing, Tenant Resolution & Analytics', () => {
  before(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
    await seedDefaultTemplates();
  });

  after(async () => {
    await teardownTestDatabase();
  });

  it('lists active seeded templates and retrieves by slug', async () => {
    const listRes = await request(app).get('/api/v1/templates');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.templates.length, 3);

    const slugRes = await request(app).get('/api/v1/templates/developer-pro');
    assert.equal(slugRes.status, 200);
    assert.equal(slugRes.body.data.template.name, 'Developer Pro');
  });

  it('validates publish requirements, publishes, resolves tenant, tracks analytics, and unpublishes immediately', async () => {
    const token = await registerAndLogin('Eswar', 'eswar@example.com');

    await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${token}`)
      .send({
        username: 'eswar',
        personalInfo: { name: 'Eswar', occupation: 'Backend Architect' },
      });

    // Cannot publish without a template selected
    const failPublish = await request(app)
      .post('/api/v1/publishing/publish')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(failPublish.status, 400);

    // Draft portfolio cannot be accessed via tenant resolution
    const draftTenant = await request(app)
      .get('/api/v1/public/portfolio')
      .set('Host', 'eswar.fullnesslabs.online');
    assert.equal(draftTenant.status, 404);

    // Select template
    const templatesRes = await request(app).get('/api/v1/templates');
    const templateId = templatesRes.body.data.templates[0]._id;

    const selectTpl = await request(app)
      .patch('/api/v1/portfolios/template')
      .set('Authorization', `Bearer ${token}`)
      .send({ templateId });
    assert.equal(selectTpl.status, 200);

    // Add a project
    await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Multi-tenant SaaS',
        technologies: ['Express', 'MongoDB'],
        displayOrder: 0,
      });

    // Publish portfolio
    const publishRes = await request(app)
      .post('/api/v1/publishing/publish')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(publishRes.status, 200);
    assert.equal(publishRes.body.data.username, 'eswar');
    assert.equal(publishRes.body.data.url, 'https://eswar.fullnesslabs.online');
    assert.equal(publishRes.body.data.status, 'published');

    // Public tenant resolution succeeds for eswar.fullnesslabs.online
    const publicRes = await request(app)
      .get('/api/v1/public/portfolio')
      .set('Host', 'eswar.fullnesslabs.online')
      .set('Referer', 'https://github.com/eswar');

    assert.equal(publicRes.status, 200);
    assert.equal(publicRes.body.data.portfolio.username, 'eswar');
    assert.equal(publicRes.body.data.portfolio.projects.length, 1);
    assert.equal(publicRes.body.data.portfolio.userId, undefined);

    // Public username lookup endpoint for Next.js SSR renderer
    const byUsernameRes = await request(app).get('/api/v1/public/portfolios/eswar');
    assert.equal(byUsernameRes.status, 200);
    assert.equal(byUsernameRes.body.data.portfolio.username, 'eswar');

    // Owner preview does NOT inflate analytics
    await request(app)
      .get('/api/v1/public/portfolio')
      .set('Host', 'eswar.fullnesslabs.online')
      .set('Authorization', `Bearer ${token}`);

    // Bot user-agent does NOT inflate analytics
    await request(app)
      .get('/api/v1/public/portfolio')
      .set('Host', 'eswar.fullnesslabs.online')
      .set('User-Agent', 'Googlebot/2.1 (+http://www.google.com/bot.html)');

    const analyticsRes = await request(app)
      .get('/api/v1/analytics/me/overview')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(analyticsRes.status, 200);
    assert.equal(analyticsRes.body.data.totalViews, 2);
    assert.equal(analyticsRes.body.data.topReferrers.length >= 1, true);

    // Rejects multi-level subdomains, reserved hosts, bare domain, unknown hosts
    for (const badHost of [
      'a.eswar.fullnesslabs.online',
      'app.fullnesslabs.online',
      'api.fullnesslabs.online',
      'fullnesslabs.online',
      'evil.com',
      'eswar.fullnesslabs.online, evil.com',
    ]) {
      const badRes = await request(app)
        .get('/api/v1/public/portfolio')
        .set('Host', badHost);
      assert.ok(
        badRes.status === 404 || badRes.status === 400,
        `Expected 400/404 for host "${badHost}", got ${badRes.status}`
      );
    }

    // Unpublishing immediately prevents public access (even after cache warm-up)
    const unpublishRes = await request(app)
      .post('/api/v1/publishing/unpublish')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(unpublishRes.status, 200);
    assert.equal(unpublishRes.body.data.status, 'unpublished');

    const afterUnpublish = await request(app)
      .get('/api/v1/public/portfolio')
      .set('Host', 'eswar.fullnesslabs.online');
    assert.equal(afterUnpublish.status, 404);
  });
});
