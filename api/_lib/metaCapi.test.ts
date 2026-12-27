import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hashEmail, hashPhone, normalizePhone, sha256 } from './metaCapi.ts';

describe('Meta CAPI hashing helpers', () => {
  it('normalizes Indonesian phone numbers to country code 62', () => {
    assert.equal(normalizePhone('0812-3456-7890'), '6281234567890');
    assert.equal(normalizePhone('81234567890'), '6281234567890');
    assert.equal(normalizePhone('+62 812 3456 7890'), '6281234567890');
  });

  it('hashes trimmed lowercase email with SHA-256', () => {
    assert.equal(hashEmail('  Bunda@Example.COM '), sha256('bunda@example.com'));
  });

  it('hashes normalized phone and rejects too-short values', () => {
    assert.equal(hashPhone('081234567890'), sha256('6281234567890'));
    assert.equal(hashPhone('123'), undefined);
  });
});
