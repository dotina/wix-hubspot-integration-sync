import { encryptToken, decryptToken } from '../crypto/tokens';
import { queryCollection, upsertByFilter, removeCollection } from '../wix/data-store';
import { getHubSpotClientId, getHubSpotClientSecret, HUBSPOT_SCOPES, getOAuthRedirectUri } from './config';
import { bootstrapHubSpotProperties } from './properties';

export type TokenRecord = {
  _id?: string;
  instanceId: string;
  accessTokenEnc: string;
  refreshTokenEnc: string;
  expiresAt: number;
  tokenObtainedAt: number;
};

export type ConnectionRecord = {
  _id?: string;
  instanceId: string;
  portalId: string;
  accountName: string;
  status: 'connected' | 'disconnected';
  connectedAt: string;
};

export function buildAuthorizeUrl(origin: string, state: string): string {
  const params = new URLSearchParams({
    client_id: getHubSpotClientId(),
    redirect_uri: getOAuthRedirectUri(origin),
    scope: HUBSPOT_SCOPES,
    state,
  });
  return `https://app.hubspot.com/oauth/authorize?${params.toString()}`;
}

async function exchangeCode(code: string, redirectUri: string) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: getHubSpotClientId(),
    client_secret: getHubSpotClientSecret(),
    redirect_uri: redirectUri,
    code,
  });
  const res = await fetch('https://api.hubapi.com/oauth/v1/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) {
    throw new Error(`HubSpot token exchange failed: ${res.status}`);
  }
  return res.json() as Promise<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
    hub_id?: number;
  }>;
}

export async function saveTokens(
  instanceId: string,
  accessToken: string,
  refreshToken: string,
  expiresIn: number,
): Promise<void> {
  const now = Date.now();
  await upsertByFilter<TokenRecord>(
    'HubSpotTokens',
    { instanceId },
    {
      instanceId,
      accessTokenEnc: await encryptToken(accessToken),
      refreshTokenEnc: await encryptToken(refreshToken),
      expiresAt: now + expiresIn * 1000,
      tokenObtainedAt: now,
    },
  );
}

export async function getTokens(instanceId: string): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  _id?: string;
} | null> {
  const rows = await queryCollection<TokenRecord>('HubSpotTokens', { instanceId });
  if (!rows.length) return null;
  const row = rows[0];
  return {
    _id: row._id,
    accessToken: await decryptToken(row.accessTokenEnc),
    refreshToken: await decryptToken(row.refreshTokenEnc),
    expiresAt: row.expiresAt,
  };
}

export async function refreshTokensIfNeeded(instanceId: string): Promise<string> {
  const tokens = await getTokens(instanceId);
  if (!tokens) throw new Error('HubSpot not connected');

  if (tokens.expiresAt > Date.now() + 60_000) {
    return tokens.accessToken;
  }

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: getHubSpotClientId(),
    client_secret: getHubSpotClientSecret(),
    refresh_token: tokens.refreshToken,
  });
  const res = await fetch('https://api.hubapi.com/oauth/v1/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error('HubSpot token refresh failed');
  const data = await res.json() as { access_token: string; refresh_token: string; expires_in: number };
  await saveTokens(
    instanceId,
    data.access_token,
    data.refresh_token ?? tokens.refreshToken,
    data.expires_in,
  );
  return data.access_token;
}

export async function handleOAuthCallback(
  code: string,
  state: string,
  origin: string,
): Promise<{ instanceId: string }> {
  const states = await queryCollection<{ _id?: string; state: string; instanceId: string; expiresAt: string }>(
    'OAuthState',
    { state },
  );
  const oauthState = states[0];
  if (!oauthState || new Date(oauthState.expiresAt).getTime() < Date.now()) {
    throw new Error('Invalid or expired OAuth state');
  }

  const tokenData = await exchangeCode(code, getOAuthRedirectUri(origin));
  const instanceId = oauthState.instanceId;
  await saveTokens(instanceId, tokenData.access_token, tokenData.refresh_token, tokenData.expires_in);

  const portalId = String(tokenData.hub_id ?? '');
  await upsertByFilter<ConnectionRecord>(
    'HubSpotConnection',
    { instanceId },
    {
      instanceId,
      portalId,
      accountName: `HubSpot Portal ${portalId}`,
      status: 'connected',
      connectedAt: new Date().toISOString(),
    },
  );

  if (oauthState._id) {
    await removeCollection('OAuthState', oauthState._id);
  }

  await bootstrapHubSpotProperties(instanceId);
  return { instanceId };
}

export async function getConnection(instanceId: string): Promise<ConnectionRecord | null> {
  const rows = await queryCollection<ConnectionRecord>('HubSpotConnection', { instanceId });
  return rows[0] ?? null;
}

export async function resolveInstanceByPortalId(portalId: string): Promise<string | null> {
  const rows = await queryCollection<ConnectionRecord>('HubSpotConnection', {
    portalId: String(portalId),
    status: 'connected',
  });
  return rows[0]?.instanceId ?? null;
}

export async function disconnectHubSpot(instanceId: string): Promise<void> {
  const connections = await queryCollection<ConnectionRecord & { _id?: string }>('HubSpotConnection', {
    instanceId,
  });
  if (connections[0]?._id) {
    await upsertByFilter<ConnectionRecord>(
      'HubSpotConnection',
      { instanceId },
      {
        ...connections[0],
        status: 'disconnected',
      },
    );
  }
  const tokens = await queryCollection<TokenRecord>('HubSpotTokens', { instanceId });
  if (tokens[0]?._id) {
    await removeCollection('HubSpotTokens', tokens[0]._id);
  }
}
