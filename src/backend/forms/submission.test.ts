import { describe, expect, it } from 'vitest';
import { extractEmailFromSubmission } from './submission';

describe('extractEmailFromSubmission', () => {
  it('reads email from submissions array by fieldKey', () => {
    const submission = {
      submissions: [{ fieldKey: 'email', value: 'from-array@example.com' }],
    };
    expect(extractEmailFromSubmission(submission)).toBe('from-array@example.com');
  });

  it('reads email from submissions array by key alias', () => {
    const submission = {
      submissions: [{ key: 'contact_email', value: 'alias@example.com' }],
    };
    expect(extractEmailFromSubmission(submission)).toBe('alias@example.com');
  });

  it('reads email from flat fields object', () => {
    const submission = { fields: { email: 'flat@example.com' } };
    expect(extractEmailFromSubmission(submission)).toBe('flat@example.com');
  });

  it('reads email from contact fallback', () => {
    const submission = { contact: { email: 'contact@example.com' } };
    expect(extractEmailFromSubmission(submission)).toBe('contact@example.com');
  });

  it('matches case-sensitive Email key', () => {
    const submission = { fields: { Email: 'caps@example.com' } };
    expect(extractEmailFromSubmission(submission)).toBe('caps@example.com');
  });

  it('returns undefined when email is missing', () => {
    expect(extractEmailFromSubmission({ submissions: [] })).toBeUndefined();
    expect(extractEmailFromSubmission({})).toBeUndefined();
  });
});
