import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getPortfolioUrl, RESERVED_USERNAMES } from '../src/constants/config.js';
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
});
