import { refreshTokensIfNeeded } from './oauth';

const CUSTOM_PROPERTIES = [
  { name: 'wix_contact_id', label: 'Wix Contact ID', type: 'string' },
  { name: 'last_sync_source', label: 'Last Sync Source', type: 'string' },
  { name: 'sync_correlation_id', label: 'Sync Correlation ID', type: 'string' },
  { name: 'wix_original_source', label: 'Wix Original Source', type: 'string' },
  { name: 'wix_page_url', label: 'Wix Page URL', type: 'string' },
  { name: 'wix_referrer', label: 'Wix Referrer', type: 'string' },
];

export async function bootstrapHubSpotProperties(instanceId: string): Promise<void> {
  const accessToken = await refreshTokensIfNeeded(instanceId);
  const existingRes = await fetch('https://api.hubapi.com/crm/v3/properties/contacts', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!existingRes.ok) return;
  const existing = await existingRes.json() as { results?: Array<{ name: string }> };
  const names = new Set((existing.results ?? []).map((p) => p.name));

  for (const prop of CUSTOM_PROPERTIES) {
    if (names.has(prop.name)) continue;
    await fetch('https://api.hubapi.com/crm/v3/properties/contacts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: prop.name,
        label: prop.label,
        type: prop.type,
        fieldType: 'text',
        groupName: 'contactinformation',
      }),
    });
  }
}
