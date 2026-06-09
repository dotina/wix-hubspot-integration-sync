import { describe, expect, it } from 'vitest';
import { isIncomingNewer, parseDateMs } from './conflict';

describe('isIncomingNewer', () => {
  it('returns true when no existing timestamp', () => {
    expect(isIncomingNewer(1000, undefined)).toBe(true);
  });

  it('returns false when incoming timestamp is missing', () => {
    expect(isIncomingNewer(undefined, 1000)).toBe(false);
  });

  it('returns true when incoming is newer than existing', () => {
    expect(isIncomingNewer(2000, 1000)).toBe(true);
  });

  it('returns true when incoming equals existing (last updated wins)', () => {
    expect(isIncomingNewer(1000, 1000)).toBe(true);
  });

  it('returns false when incoming is older than existing', () => {
    expect(isIncomingNewer(500, 1000)).toBe(false);
  });
});

describe('parseDateMs', () => {
  it('returns undefined for null and undefined', () => {
    expect(parseDateMs(null)).toBeUndefined();
    expect(parseDateMs(undefined)).toBeUndefined();
  });

  it('parses ISO date strings', () => {
    const ms = parseDateMs('2024-06-01T12:00:00.000Z');
    expect(ms).toBe(new Date('2024-06-01T12:00:00.000Z').getTime());
  });

  it('returns undefined for invalid dates', () => {
    expect(parseDateMs('not-a-date')).toBeUndefined();
  });
});
