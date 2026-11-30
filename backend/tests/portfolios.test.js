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
        layoutMode: 'canvas',
        canvasHeight: 1400,
        canvasBackgroundColor: '#0F172A',
        blocks: [
          {
            id: 'blk-nav',
            type: 'navbar',
            colSpan: 2,
            hidden: false,
            frame: { x: 32, y: 16, w: 936, h: 72, z: 3, locked: false },
            props: {
              brandText: 'Eswar',
              ctaLabel: 'Contact',
              ctaUrl: '#contact',
              links: [{ label: 'Projects', url: '#projects' }],
            },
            style: {
              align: 'left',
              padding: 'sm',
              variant: 'card',
              radius: 'xl',
              opacity: 100,
              backgroundColor: '#1E293B',
              textColor: '#F8FAFC',
              slots: {
                brandText: {
                  textColor: '#F59E0B',
                  fontFamily: 'serif',
                  fontSize: 22,
                  italic: true,
                },
              },
            },
          },
          {
            id: 'blk-hero',
            type: 'hero',
            colSpan: 2,
            hidden: false,
            frame: { x: 40, y: 100, w: 920, h: 240, z: 1, locked: false },
            props: { showAvatar: true },
            style: { align: 'left', padding: 'md', variant: 'card', radius: '2xl', opacity: 100 },
          },
          {
            id: 'blk-carousel',
            type: 'carousel',
            colSpan: 2,
            hidden: false,
            frame: { x: 40, y: 360, w: 920, h: 280, z: 2, locked: false },
            props: {
              title: 'Showcase',
              autoPlay: false,
              slides: [{ imageUrl: 'https://fullnesslabs.online/demo.png', title: 'Slide 1', caption: 'Demo' }],
            },
            style: { align: 'left', padding: 'md', variant: 'card', radius: 'xl', opacity: 100 },
          },
          {
            id: 'blk-footer',
            type: 'footer',
            colSpan: 2,
            hidden: false,
            frame: { x: 40, y: 660, w: 920, h: 120, z: 1, locked: false },
            props: { brandName: 'Eswar', copyright: '2026 Eswar', showSocials: true, links: [] },
            style: { align: 'center', padding: 'md', variant: 'minimal', radius: 'xl', opacity: 100 },
          },
          {
            id: 'blk-section-about',
            type: 'section',
            colSpan: 2,
            hidden: false,
            parentId: null,
            frame: { x: 32, y: 800, w: 936, h: 320, z: 1, locked: false },
            props: { sectionId: 'about', title: 'About Me', showTitle: true },
            style: { align: 'left', padding: 'md', variant: 'card', radius: '2xl', opacity: 100 },
          },
          {
            id: 'blk-about-text',
            type: 'text',
            colSpan: 1,
            hidden: false,
            parentId: 'blk-section-about',
            frame: { x: 56, y: 860, w: 420, h: 180, z: 2, locked: false },
            props: { title: 'Bio', body: 'Grouped inside About section' },
            style: {
              align: 'left',
              padding: 'md',
              variant: 'default',
              radius: 'xl',
              opacity: 100,
              fontFamily: 'serif',
              fontWeight: 'medium',
              italic: true,
              fontSize: 18,
              textColor: '#E2E8F0',
            },
          },
          {
            id: 'blk-links',
            type: 'links',
            colSpan: 1,
            hidden: false,
            frame: { x: 500, y: 860, w: 360, h: 180, z: 2, locked: false },
            props: {
              title: 'My Links',
              layout: 'pills',
              openInNewTab: true,
              links: [{ label: 'Portfolio', url: '#about' }],
            },
            style: { align: 'left', padding: 'md', variant: 'card', radius: 'xl', opacity: 100 },
          },
          {
            id: 'blk-button',
            type: 'button',
            colSpan: 1,
            hidden: false,
            frame: { x: 32, y: 1080, w: 48, h: 32, z: 2, locked: false },
            props: {
              label: 'Jump to About',
              url: '#about',
              openInNewTab: false,
              buttonVariant: 'outline',
              buttonSize: 'lg',
              buttonColor: '#10B981',
              rounded: 'full',
              fullWidth: true,
            },
            style: {
              align: 'center',
              padding: 'sm',
              paddingX: 10,
              paddingY: 6,
              marginX: 12,
              marginY: 8,
              variant: 'minimal',
              radius: 'xl',
              opacity: 100,
            },
          },
        ],
      });

    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.portfolio.personalInfo.name, 'Eswar');
    assert.equal(patchRes.body.data.portfolio.personalInfo.occupation, 'Developer');
    assert.equal(patchRes.body.data.portfolio.personalInfo.bio, 'Updated bio');
    assert.equal(patchRes.body.data.portfolio.education.length, 1);
    assert.equal(patchRes.body.data.portfolio.experience.length, 1);
    assert.equal(patchRes.body.data.portfolio.blocks.length, 8);
    assert.equal(patchRes.body.data.portfolio.layoutMode, 'canvas');
    assert.equal(patchRes.body.data.portfolio.canvasHeight, 1400);
    assert.equal(patchRes.body.data.portfolio.canvasBackgroundColor, '#0F172A');
    assert.equal(patchRes.body.data.portfolio.blocks[0].type, 'navbar');
    assert.equal(patchRes.body.data.portfolio.blocks[0].style.slots.brandText.textColor, '#F59E0B');
    assert.equal(patchRes.body.data.portfolio.blocks[0].style.slots.brandText.fontSize, 22);
    assert.equal(patchRes.body.data.portfolio.blocks[1].frame.w, 920);
    assert.equal(patchRes.body.data.portfolio.blocks[4].type, 'section');
    assert.equal(patchRes.body.data.portfolio.blocks[4].props.sectionId, 'about');
    assert.equal(patchRes.body.data.portfolio.blocks[5].parentId, 'blk-section-about');
    assert.equal(patchRes.body.data.portfolio.blocks[5].style.fontFamily, 'serif');
    assert.equal(patchRes.body.data.portfolio.blocks[5].style.fontSize, 18);
    assert.equal(patchRes.body.data.portfolio.blocks[5].style.italic, true);
    assert.equal(patchRes.body.data.portfolio.blocks[6].type, 'links');
    assert.equal(patchRes.body.data.portfolio.blocks[6].props.layout, 'pills');
    assert.equal(patchRes.body.data.portfolio.blocks[7].type, 'button');
    assert.equal(patchRes.body.data.portfolio.blocks[7].frame.w, 48);
    assert.equal(patchRes.body.data.portfolio.blocks[7].style.paddingX, 10);
    assert.equal(patchRes.body.data.portfolio.blocks[7].style.paddingY, 6);
    assert.equal(patchRes.body.data.portfolio.blocks[7].style.marginX, 12);
    assert.equal(patchRes.body.data.portfolio.blocks[7].style.marginY, 8);
    assert.equal(patchRes.body.data.portfolio.blocks[7].props.url, '#about');
    assert.equal(patchRes.body.data.portfolio.blocks[7].props.buttonVariant, 'outline');

    // Rejects invalid block type
    const badBlock = await request(app)
      .patch('/api/v1/portfolios/me')
      .set('Authorization', `Bearer ${user.token}`)
      .send({
        blocks: [{ id: 'x', type: 'script-tag', colSpan: 2 }],
      });
    assert.equal(badBlock.status, 400);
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
