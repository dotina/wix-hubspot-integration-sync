import { refreshTokensIfNeeded } from './oauth';

export type HubSpotContact = {
  id: string;
  properties: Record<string, string | null | undefined>;
};

async function hubSpotFetch(
  instanceId: string,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const accessToken = await refreshTokensIfNeeded(instanceId);
  return fetch(`https://api.hubapi.com${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
}

export async function searchContactByEmail(
  instanceId: string,
  email: string,
): Promise<HubSpotContact | null> {
  const res = await hubSpotFetch(instanceId, '/crm/v3/objects/contacts/search', {
    method: 'POST',
    body: JSON.stringify({
      filterGroups: [
        {
          filters: [{ propertyName: 'email', operator: 'EQ', value: email }],
        },
      ],
      properties: ['email', 'firstname', 'lastname', 'phone', 'lastmodifieddate'],
    }),
  });
  if (!res.ok) return null;
  const data = await res.json() as { results?: HubSpotContact[] };
  return data.results?.[0] ?? null;
}

export async function getContact(
  instanceId: string,
  hubspotId: string,
  properties?: string[],
): Promise<HubSpotContact | null> {
  const props = properties?.join(',') ?? [
    'email', 'firstname', 'lastname', 'phone', 'lastmodifieddate',
    'last_sync_source', 'sync_correlation_id', 'wix_contact_id',
  ].join(',');
  const res = await hubSpotFetch(
    instanceId,
    `/crm/v3/objects/contacts/${hubspotId}?properties=${props}`,
  );
  if (!res.ok) return null;
  return res.json() as Promise<HubSpotContact>;
}

export async function createContact(
  instanceId: string,
  properties: Record<string, string>,
): Promise<HubSpotContact> {
  const res = await hubSpotFetch(instanceId, '/crm/v3/objects/contacts', {
    method: 'POST',
    body: JSON.stringify({ properties }),
  });
  if (!res.ok) {
    throw new Error(`HubSpot create contact failed: ${res.status}`);
  }
  return res.json() as Promise<HubSpotContact>;
}

export async function updateContact(
  instanceId: string,
  hubspotId: string,
  properties: Record<string, string>,
): Promise<HubSpotContact> {
  const res = await hubSpotFetch(instanceId, `/crm/v3/objects/contacts/${hubspotId}`, {
    method: 'PATCH',
    body: JSON.stringify({ properties }),
  });
  if (!res.ok) {
    throw new Error(`HubSpot update contact failed: ${res.status}`);
  }
  return res.json() as Promise<HubSpotContact>;
}

export async function listContactProperties(instanceId: string) {
  const res = await hubSpotFetch(instanceId, '/crm/v3/properties/contacts');
  if (!res.ok) throw new Error('Failed to load HubSpot properties');
  const data = await res.json() as { results?: Array<{ name: string; label: string; type: string; fieldType: string; modificationMetadata?: { readOnlyValue?: boolean } }> };
  return (data.results ?? [])
    .filter((p) => !p.modificationMetadata?.readOnlyValue)
    .map((p) => ({ name: p.name, label: p.label, type: p.type, fieldType: p.fieldType }));
}
