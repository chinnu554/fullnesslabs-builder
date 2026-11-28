import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getPortfolioUrl, RESERVED_USERNAMES } from '../src/constants/config.js';
import {
  BLOCK_CATALOG,
  BLOCK_TEXT_SLOTS,
  createBlock,
  createStarterBlocks,
  duplicateBlockGroup,
  ensureBlockFrames,
  FONT_FAMILY_OPTIONS,
  FONT_WEIGHT_OPTIONS,
  groupBlocksIntoSection,
  moveBlockGroup,
  removeBlockGroup,
  sanitizeSectionId,
  ungroupSectionBlock,
} from '../src/constants/blocks.js';
import { extractApiError, formatDate, formatShortDate } from '../src/utils/formatters.js';
import {
  loginSchema,
  projectSchema,
  registerSchema,
  usernameSchema,
} from '../src/utils/validators.js';

describe('Frontend Validators & Utilities', () => {
  it('validates portfolio subdomain usernames and blocks reserved names', () => {
    assert.equal(usernameSchema.safeParse('eswar').success, true);
    assert.equal(usernameSchema.safeParse('john-doe').success, true);
    assert.equal(usernameSchema.safeParse('a').success, false);
    assert.equal(usernameSchema.safeParse('-eswar').success, false);
    assert.equal(usernameSchema.safeParse('es--war').success, false);

    for (const reserved of RESERVED_USERNAMES) {
      assert.equal(usernameSchema.safeParse(reserved).success, false);
    }
  });

  it('validates register, login, and project schemas', () => {
    const validReg = registerSchema.safeParse({
      name: 'Eswar',
      email: 'ESWAR@example.com',
      password: 'StrongPassword123',
      confirmPassword: 'StrongPassword123',
    });
    assert.equal(validReg.success, true);
    assert.equal(validReg.data.email, 'eswar@example.com');

    const mismatch = registerSchema.safeParse({
      name: 'Eswar',
      email: 'eswar@example.com',
      password: 'StrongPassword123',
      confirmPassword: 'DifferentPassword123',
    });
    assert.equal(mismatch.success, false);

    assert.equal(
      loginSchema.safeParse({ email: 'eswar@example.com', password: 'StrongPassword123' }).success,
      true
    );

    const validProj = projectSchema.safeParse({
      title: 'Fullness Labs',
      githubUrl: 'https://github.com/eswar/fullness',
      displayOrder: '2',
    });
    assert.equal(validProj.success, true);
    assert.equal(validProj.data.displayOrder, 2);
  });

  it('formats URLs, dates, and API errors cleanly', () => {
    assert.equal(getPortfolioUrl('eswar'), 'https://eswar.fullnesslabs.online');
    assert.equal(formatDate(null), '—');
    assert.equal(formatShortDate('2026-11-28T00:00:00.000Z'), 'Nov 28');

    const extracted = extractApiError({
      response: {
        status: 409,
        data: { message: 'Username taken', errors: [{ field: 'username', message: 'Taken' }] },
      },
    });
    assert.equal(extracted.statusCode, 409);
    assert.equal(extracted.message, 'Username taken');
    assert.equal(extracted.errors.length, 1);
  });

  it('creates valid Bento blocks and starter layouts', () => {
    const starter = createStarterBlocks();
    assert.ok(starter.length >= 4);
    assert.equal(starter[0].type, 'navbar');

    const btn = createBlock('button');
    assert.equal(btn.type, 'button');
    assert.equal(btn.colSpan, 1);
    assert.ok(btn.id.startsWith('blk-button-'));
    assert.equal(BLOCK_CATALOG.length, 11);
    assert.equal(BLOCK_CATALOG.some((item) => item.category === 'Portfolio Data'), false);
    assert.ok(FONT_FAMILY_OPTIONS.some((f) => f.id === 'serif'));
    assert.ok(FONT_WEIGHT_OPTIONS.some((w) => w.id === 'bold'));
    assert.deepEqual(
      BLOCK_TEXT_SLOTS.navbar.map((s) => s.key),
      ['brandText', 'links', 'ctaLabel']
    );
    assert.deepEqual(
      BLOCK_TEXT_SLOTS.links.map((s) => s.key),
      ['title', 'links']
    );
    const secBlock = createBlock('section');
    assert.equal(secBlock.frame.w, 520);
    assert.equal(secBlock.frame.h, 180);
    for (const type of ['section', 'links', 'navbar', 'carousel', 'footer']) {
      const entry = BLOCK_CATALOG.find((item) => item.type === type);
      assert.ok(entry, `Expected ${type} in BLOCK_CATALOG`);
      assert.ok('backgroundColor' in entry.defaultStyle);
      assert.ok('textColor' in entry.defaultStyle);
    }

    assert.equal(sanitizeSectionId('  #About Me! '), 'about-me');

    const autoFramed = ensureBlockFrames([
      { id: 'b1', type: 'text', colSpan: 1, props: {}, style: {} },
      { id: 'b2', type: 'image', colSpan: 1, props: {}, style: {} },
    ]);
    assert.equal(autoFramed[0].frame.x, 32);
    assert.equal(autoFramed[1].frame.x, 512);
    assert.equal(autoFramed[0].frame.y, autoFramed[1].frame.y);

    const grouped = groupBlocksIntoSection(autoFramed, ['b1', 'b2'], {
      sectionId: 'About Section',
      title: 'About',
    });
    assert.equal(grouped.section.type, 'section');
    assert.equal(grouped.section.props.sectionId, 'about-section');
    assert.equal(grouped.blocks.length, 3);
    assert.equal(grouped.blocks[1].parentId, grouped.section.id);
    assert.equal(grouped.blocks[2].parentId, grouped.section.id);

    const moved = moveBlockGroup(grouped.blocks, grouped.section.id, {
      ...grouped.section.frame,
      x: grouped.section.frame.x + 20,
      y: grouped.section.frame.y + 40,
    });
    assert.equal(moved[1].frame.x, autoFramed[0].frame.x + 20);
    assert.equal(moved[1].frame.y, autoFramed[0].frame.y + 40);

    const duplicated = duplicateBlockGroup(moved, grouped.section.id);
    assert.equal(duplicated.blocks.length, 6);

    const ungrouped = ungroupSectionBlock(grouped.blocks, grouped.section.id);
    assert.equal(ungrouped.length, 2);
    assert.equal(ungrouped[0].parentId, null);

    const removed = removeBlockGroup(grouped.blocks, grouped.section.id);
    assert.equal(removed.length, 0);
  });
});
