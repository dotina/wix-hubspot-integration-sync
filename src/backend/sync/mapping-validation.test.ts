import { describe, expect, it } from 'vitest';
import { validateMappings } from './mapping-validation';
import type { FieldMapping } from './types';

const baseMapping = (overrides: Partial<FieldMapping> = {}): FieldMapping => ({
  instanceId: 'inst-1',
  wixFieldKey: 'email',
  wixFieldLabel: 'Email',
  hubspotProperty: 'email',
  direction: 'bidirectional',
  transform: 'none',
  ...overrides,
});

describe('validateMappings', () => {
  it('accepts valid mappings with email via wixFieldKey', () => {
    expect(validateMappings([baseMapping()])).toBeNull();
  });

  it('accepts valid mappings with email via hubspotProperty only', () => {
    expect(
      validateMappings([
        baseMapping({ wixFieldKey: 'contact_email', hubspotProperty: 'email' }),
      ]),
    ).toBeNull();
  });

  it('rejects mappings without email', () => {
    expect(
      validateMappings([
        baseMapping({ wixFieldKey: 'firstName', hubspotProperty: 'firstname' }),
      ]),
    ).toBe('Email mapping is required');
  });

  it('rejects missing wixFieldKey or hubspotProperty', () => {
    expect(validateMappings([baseMapping({ wixFieldKey: '' })])).toBe(
      'Each mapping requires wixFieldKey and hubspotProperty',
    );
    expect(validateMappings([baseMapping({ hubspotProperty: '' })])).toBe(
      'Each mapping requires wixFieldKey and hubspotProperty',
    );
  });

  it('rejects invalid direction', () => {
    expect(
      validateMappings([
        baseMapping({ direction: 'invalid' as FieldMapping['direction'] }),
      ]),
    ).toBe('Invalid direction: invalid');
  });

  it('rejects invalid transform', () => {
    expect(
      validateMappings([
        baseMapping({ transform: 'uppercase' as FieldMapping['transform'] }),
      ]),
    ).toBe('Invalid transform: uppercase');
  });

  it('rejects duplicate HubSpot properties', () => {
    expect(
      validateMappings([
        baseMapping(),
        baseMapping({ wixFieldKey: 'firstName', hubspotProperty: 'email' }),
      ]),
    ).toBe('Duplicate HubSpot property: email');
  });
});
