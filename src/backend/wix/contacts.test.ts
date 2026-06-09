import { describe, expect, it } from 'vitest';
import { extractWixFieldValue, getWixUpdatedMs } from './contacts';

describe('extractWixFieldValue', () => {
  it('reads email from info.primaryEmail', () => {
    const contact = {
      info: { primaryEmail: { email: 'a@example.com' } },
    };
    expect(extractWixFieldValue(contact, 'email')).toBe('a@example.com');
  });

  it('reads email from primaryInfo fallback', () => {
    const contact = { primaryInfo: { email: 'b@example.com' } };
    expect(extractWixFieldValue(contact, 'email')).toBe('b@example.com');
  });

  it('reads first and last name from info.name', () => {
    const contact = { info: { name: { first: 'Ada', last: 'Lovelace' } } };
    expect(extractWixFieldValue(contact, 'firstName')).toBe('Ada');
    expect(extractWixFieldValue(contact, 'lastName')).toBe('Lovelace');
  });

  it('reads phone from info.phones array', () => {
    const contact = { info: { phones: [{ phone: '+15551234567' }] } };
    expect(extractWixFieldValue(contact, 'phone')).toBe('+15551234567');
  });

  it('reads company as string or nested name', () => {
    expect(extractWixFieldValue({ info: { company: 'Wix' } }, 'company')).toBe('Wix');
    expect(
      extractWixFieldValue({ info: { company: { name: 'HubSpot' } } }, 'company'),
    ).toBe('HubSpot');
  });

  it('reads extended field values', () => {
    const contact = {
      info: { extendedFields: { custom_tag: { value: 'vip' } } },
    };
    expect(extractWixFieldValue(contact, 'custom_tag')).toBe('vip');
  });

  it('returns undefined for unknown fields', () => {
    expect(extractWixFieldValue({ info: {} }, 'missing')).toBeUndefined();
  });
});

describe('getWixUpdatedMs', () => {
  it('reads _updatedDate', () => {
    const ms = getWixUpdatedMs({ _updatedDate: '2024-01-15T10:00:00.000Z' });
    expect(ms).toBe(new Date('2024-01-15T10:00:00.000Z').getTime());
  });

  it('falls back to updatedDate and lastUpdated', () => {
    expect(getWixUpdatedMs({ updatedDate: '2024-02-01T00:00:00.000Z' })).toBeDefined();
    expect(getWixUpdatedMs({ lastUpdated: '2024-03-01T00:00:00.000Z' })).toBeDefined();
  });

  it('returns undefined when no update timestamp exists', () => {
    expect(getWixUpdatedMs({})).toBeUndefined();
  });
});
