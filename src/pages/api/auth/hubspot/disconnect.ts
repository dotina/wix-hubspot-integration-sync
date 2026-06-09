import type { APIRoute } from 'astro';
import { disconnectHubSpot } from '../../../../backend/hubspot/oauth';
import { requireUserInstance } from '../../../../backend/wix/instance';

export const POST: APIRoute = async () => {
  try {
    const instanceId = await requireUserInstance();
    await disconnectHubSpot(instanceId);
    return new Response(JSON.stringify({ ok: true }), {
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
