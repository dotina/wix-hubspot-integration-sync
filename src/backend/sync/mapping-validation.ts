import type { FieldMapping, FieldTransform, SyncDirection } from './types';

const VALID_DIRECTIONS: SyncDirection[] = ['wix_to_hubspot', 'hubspot_to_wix', 'bidirectional'];
const VALID_TRANSFORMS: FieldTransform[] = ['none', 'trim', 'lowercase'];

export function validateMappings(mappings: FieldMapping[]): string | null {
  if (!mappings.some((m) => m.wixFieldKey === 'email' || m.hubspotProperty === 'email')) {
    return 'Email mapping is required';
  }

  const hsProps = new Set<string>();
  for (const m of mappings) {
    if (!m.wixFieldKey || !m.hubspotProperty) {
      return 'Each mapping requires wixFieldKey and hubspotProperty';
    }
    if (!VALID_DIRECTIONS.includes(m.direction)) {
      return `Invalid direction: ${m.direction}`;
    }
    if (!VALID_TRANSFORMS.includes(m.transform)) {
      return `Invalid transform: ${m.transform}`;
    }
    if (hsProps.has(m.hubspotProperty)) {
      return `Duplicate HubSpot property: ${m.hubspotProperty}`;
    }
    hsProps.add(m.hubspotProperty);
  }
  return null;
}
