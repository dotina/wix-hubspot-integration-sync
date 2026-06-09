export const HUBSPOT_SCOPES = [
  'crm.objects.contacts.read',
  'crm.objects.contacts.write',
  'crm.schemas.contacts.read',
  'oauth',
].join(' ');

export function getHubSpotClientId(): string {
  const id =
    import.meta.env.PUBLIC_HUBSPOT_CLIENT_ID ??
    import.meta.env.HUBSPOT_CLIENT_ID;
  if (!id) throw new Error('HUBSPOT_CLIENT_ID is not configured');
  return id;
}

export function getHubSpotClientSecret(): string {
  const secret = import.meta.env.HUBSPOT_CLIENT_SECRET;
  if (!secret) throw new Error('HUBSPOT_CLIENT_SECRET is not configured');
  return secret;
}

export function getOAuthRedirectUri(origin: string): string {
  return `${origin}/api/auth/hubspot/callback`;
}
