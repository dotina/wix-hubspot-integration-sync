import type { APIRoute } from 'astro';
const randomUUID = () => crypto.randomUUID();
import { buildAuthorizeUrl } from '../../../../backend/hubspot/oauth';
import { insertCollection } from '../../../../backend/wix/data-store';
import { requireUserInstance } from '../../../../backend/wix/instance';

export const POST: APIRoute = async ({ url }) => {
  try {
    const instanceId = await requireUserInstance();
    const state = randomUUID();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await insertCollection('OAuthState', { state, instanceId, expiresAt });

    const authorizeUrl = buildAuthorizeUrl(url.origin, state);
    return new Response(JSON.stringify({ authorizeUrl }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
