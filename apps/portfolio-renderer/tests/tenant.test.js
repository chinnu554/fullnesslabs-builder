import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractSubdomainUsername } from '../src/lib/tenant.js';

describe('Portfolio Renderer Hostname Extraction', () => {
  it('extracts valid one-level subdomains on fullnesslabs.online', () => {
    assert.equal(extractSubdomainUsername('eswar.fullnesslabs.online'), 'eswar');
    assert.equal(extractSubdomainUsername('john-doe.fullnesslabs.online:3000'), 'john-doe');
  });

  it('rejects reserved, multi-level, bare, and unknown hosts', () => {
    assert.equal(extractSubdomainUsername('fullnesslabs.online'), null);
    assert.equal(extractSubdomainUsername('www.fullnesslabs.online'), null);
    assert.equal(extractSubdomainUsername('app.fullnesslabs.online'), null);
    assert.equal(extractSubdomainUsername('api.fullnesslabs.online'), null);
    assert.equal(extractSubdomainUsername('a.eswar.fullnesslabs.online'), null);
    assert.equal(extractSubdomainUsername('evil.com'), null);
    assert.equal(extractSubdomainUsername('eswar.fullnesslabs.online, evil.com'), null);
  });
});
