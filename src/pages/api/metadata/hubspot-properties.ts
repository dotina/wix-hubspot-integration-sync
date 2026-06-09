import type { APIRoute } from 'astro';
import { listContactProperties } from '../../../backend/hubspot/client';
import { getConnection } from '../../../backend/hubspot/oauth';
import { requireUserInstance } from '../../../backend/wix/instance';

export const GET: APIRoute = async () => {
  try {
    const instanceId = await requireUserInstance();
    const connection = await getConnection(instanceId);
    if (!connection || connection.status !== 'connected') {
      return new Response(JSON.stringify({ error: 'HubSpot not connected' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const properties = await listContactProperties(instanceId);
    return new Response(JSON.stringify({ properties }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }
};
