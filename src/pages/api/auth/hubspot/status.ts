import type { APIRoute } from 'astro';
import { getConnection } from '../../../../backend/hubspot/oauth';
import { requireUserInstance } from '../../../../backend/wix/instance';

export const GET: APIRoute = async () => {
  try {
    const instanceId = await requireUserInstance();
    const connection = await getConnection(instanceId);
    if (!connection || connection.status !== 'connected') {
      return new Response(JSON.stringify({ status: 'disconnected' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(
      JSON.stringify({
        status: 'connected',
        accountName: connection.accountName,
        portalId: connection.portalId,
        connectedAt: connection.connectedAt,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
