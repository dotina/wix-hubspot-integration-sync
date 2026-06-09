import { describe, expect, it } from 'vitest';
import { buildAuthorizeUrl } from './oauth';
import { getOAuthRedirectUri } from './config';

describe('HubSpot OAuth helpers', () => {
  it('builds redirect URI from origin', () => {
    expect(getOAuthRedirectUri('https://abc123.wix.run')).toBe(
      'https://abc123.wix.run/api/auth/hubspot/callback',
    );
  });

  it('builds authorize URL with client id, scopes, and state', () => {
    const url = buildAuthorizeUrl('https://abc123.wix.run', 'state-token-123');
    expect(url).toContain('https://app.hubspot.com/oauth/authorize?');
    expect(url).toContain('client_id=test-client-id');
    expect(url).toContain('state=state-token-123');
    expect(url).toContain(
      encodeURIComponent('https://abc123.wix.run/api/auth/hubspot/callback'),
    );
    expect(url).toContain('crm.objects.contacts.read');
  });
});
