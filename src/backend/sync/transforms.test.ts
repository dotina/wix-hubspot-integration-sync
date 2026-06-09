import { describe, expect, it } from 'vitest';
import { applyTransform, hashPayload } from './transforms';

describe('applyTransform', () => {
  it('returns empty string for nullish values', () => {
    expect(applyTransform(null, 'none')).toBe('');
    expect(applyTransform(undefined, 'trim')).toBe('');
  });

  it('returns string as-is for none transform', () => {
    expect(applyTransform('  Hello  ', 'none')).toBe('  Hello  ');
  });

  it('trims whitespace', () => {
    expect(applyTransform('  hello  ', 'trim')).toBe('hello');
  });

  it('lowercases and trims', () => {
    expect(applyTransform('  HeLLo@Wix.com  ', 'lowercase')).toBe('hello@wix.com');
  });
});

describe('hashPayload', () => {
  it('returns the same hash for identical payloads regardless of key order', () => {
    const a = hashPayload({ email: 'a@b.com', firstname: 'Ada' });
    const b = hashPayload({ firstname: 'Ada', email: 'a@b.com' });
    expect(a).toBe(b);
  });

  it('returns different hashes for different payloads', () => {
    const a = hashPayload({ email: 'a@b.com' });
    const b = hashPayload({ email: 'b@a.com' });
    expect(a).not.toBe(b);
  });

  it('returns a string hash', () => {
    expect(typeof hashPayload({ email: 'test@example.com' })).toBe('string');
  });
});
