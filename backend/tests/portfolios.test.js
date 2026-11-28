import './helpers/testEnv.js';
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import Domain from '../src/modules/publishing/domain.model.js';
import Project from '../src/modules/projects/project.model.js';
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
  return {
    token: loginRes.body.data.accessToken,
    user: loginRes.body.data.user,
  };
}

describe('Portfolios, Usernames & Projects Ownership', () => {
  before(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  after(async () => {
    await teardownTestDatabase();
  });

  it('enforces username uniqueness and reserved subdomains', async () => {
    const userA = await registerAndLogin('Eswar', 'eswar@example.com');
    const userB = await registerAndLogin('John', 'john@example.com');

    for (const reserved of ['www', 'app', 'api', 'admin', 'mail', 'support']) {
      const reservedRes = await request(app)
        .post('/api/v1/portfolios')
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ username: reserved });

      assert.equal(reservedRes.status, 400, `Expected 400 for reserved username ${reserved}`);
    }

    const createA = await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        username: 'eswar',
        personalInfo: { name: 'Eswar', occupation: 'Engineer' },
      });

    assert.equal(createA.status, 201);
    assert.equal(createA.body.data.portfolio.username, 'eswar');

    // Automatically provisions platform subdomain
    const domainDoc = await Domain.findOne({ hostname: 'eswar.fullnesslabs.online' });
    assert.ok(domainDoc);
    assert.equal(domainDoc.type, 'subdomain');

    // Enforces 1 portfolio per user
    const secondForA = await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ username: 'eswar-two' });
    assert.equal(secondForA.status, 409);

    // Enforces unique username across users
    const duplicateForB = await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ username: 'eswar' });
    assert.equal(duplicateForB.status, 409);
  });

  it('prevents updating internal portfolio fields and preserves nested fields on partial PATCH', async () => {
    const user = await registerAndLogin('Eswar', 'eswar@example.com');

    await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${user.token}`)
      .send({
        username: 'eswar',
        personalInfo: { name: 'Eswar', occupation: 'Developer', bio: 'Initial bio' },
      });

    // Rejects status injection
    const badPatch = await request(app)
      .patch('/api/v1/portfolios/me')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ status: 'published' });
    assert.equal(badPatch.status, 400);

    // Partial nested update keeps existing personalInfo.name & occupation
    const patchRes = await request(app)
      .patch('/api/v1/portfolios/me')
      .set('Authorization', `Bearer ${user.token}`)
      .send({
        personalInfo: { bio: 'Updated bio' },
        education: [
          {
            institution: 'IIT Hyderabad',
            degree: 'B.Tech',
            fieldOfStudy: 'Computer Science',
            startYear: '2018',
            endYear: '2022',
          },
        ],
        experience: [
          {
            company: 'Fullness Labs',
            jobTitle: 'Senior Engineer',
            employmentType: 'Full-time',
            startDate: '2022-06',
            endDate: 'Present',
          },
        ],
      });

    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.portfolio.personalInfo.name, 'Eswar');
    assert.equal(patchRes.body.data.portfolio.personalInfo.occupation, 'Developer');
    assert.equal(patchRes.body.data.portfolio.personalInfo.bio, 'Updated bio');
    assert.equal(patchRes.body.data.portfolio.education.length, 1);
    assert.equal(patchRes.body.data.portfolio.experience.length, 1);
  });

  it('prevents cross-user access, modification, or deletion of projects and portfolios', async () => {
    const userA = await registerAndLogin('Eswar', 'eswar@example.com');
    const userB = await registerAndLogin('Alex', 'alex@example.com');

    await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ username: 'eswar', personalInfo: { name: 'Eswar' } });

    await request(app)
      .post('/api/v1/portfolios')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ username: 'alex', personalInfo: { name: 'Alex' } });

    const projA = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        title: 'Cloud Engine',
        technologies: ['Node.js', 'MongoDB'],
        githubUrl: 'https://github.com/eswar/cloud-engine',
        displayOrder: 2,
      });

    assert.equal(projA.status, 201);
    const projectId = projA.body.data.project._id;

    // Create another project with displayOrder 1 to verify display ordering
    await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        title: 'First Project',
        technologies: ['React'],
        displayOrder: 1,
      });

    const listA = await request(app)
      .get('/api/v1/projects')
      .set('Authorization', `Bearer ${userA.token}`);
    assert.equal(listA.status, 200);
    assert.equal(listA.body.data.projects[0].title, 'First Project');
    assert.equal(listA.body.data.projects[1].title, 'Cloud Engine');

    // User B cannot read, update, or delete User A's project
    const readAsB = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    assert.equal(readAsB.status, 404);

    const updateAsB = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ title: 'Hijacked' });
    assert.equal(updateAsB.status, 404);

    const deleteAsB = await request(app)
      .delete(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    assert.equal(deleteAsB.status, 404);

    // User A deletes portfolio -> cascades projects and domain
    const delPortfolio = await request(app)
      .delete('/api/v1/portfolios/me')
      .set('Authorization', `Bearer ${userA.token}`);
    assert.equal(delPortfolio.status, 200);

    const remainingProjects = await Project.countDocuments({ _id: projectId });
    assert.equal(remainingProjects, 0);

    // User B's portfolio remains untouched
    const getB = await request(app)
      .get('/api/v1/portfolios/me')
      .set('Authorization', `Bearer ${userB.token}`);
    assert.equal(getB.status, 200);
    assert.equal(getB.body.data.portfolio.username, 'alex');
  });
});
