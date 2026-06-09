import type { APIRoute } from 'astro';
import { handleOAuthCallback } from '../../../../backend/hubspot/oauth';
import { ensureHubSpotExtendedField } from '../../../../backend/wix/contacts';

export const GET: APIRoute = async ({ url, request }) => {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error) {
    return new Response(`HubSpot OAuth error: ${error}`, { status: 400 });
  }

  if (!code || !state) {
    return new Response('Missing code or state', { status: 400 });
  }

  try {
    const origin = new URL(request.url).origin;
    const { instanceId } = await handleOAuthCallback(code, state, origin);
    await ensureHubSpotExtendedField();
    return Response.redirect(`${origin}?connected=1&instance=${instanceId}`, 302);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'OAuth failed';
    return new Response(message, { status: 400 });
  }
};
