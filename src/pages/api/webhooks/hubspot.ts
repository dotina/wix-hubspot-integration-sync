import type { APIRoute } from 'astro';
import { getHubSpotClientSecret } from '../../../backend/hubspot/config';
import { getContact } from '../../../backend/hubspot/client';
import { resolveInstanceByPortalId } from '../../../backend/hubspot/oauth';
import { verifyHubSpotSignatureV3 } from '../../../backend/hubspot/webhook-verify';
import { syncHubSpotContactToWix } from '../../../backend/sync/engine';
import { safeLog } from '../../../backend/logging/safe-logger';

type HubSpotWebhookEvent = {
  subscriptionType?: string;
  portalId?: number | string;
  objectId?: number | string;
  propertyName?: string;
  propertyValue?: string;
};

export const POST: APIRoute = async ({ request }) => {
  const rawBody = await request.text();

  try {
    await verifyHubSpotSignatureV3(request.headers, rawBody, getHubSpotClientSecret());
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Invalid signature';
    return new Response(message, { status: 401 });
  }

  let events: HubSpotWebhookEvent[];
  try {
    events = JSON.parse(rawBody) as HubSpotWebhookEvent[];
    if (!Array.isArray(events)) events = [events as HubSpotWebhookEvent];
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  for (const evt of events) {
    const portalId = String(evt.portalId ?? '');
    if (!portalId) continue;

    const instanceId = await resolveInstanceByPortalId(portalId);
    if (!instanceId) continue;

    const hubspotId = String(evt.objectId ?? '');
    if (!hubspotId) continue;

    const contact = await getContact(instanceId, hubspotId);
    if (!contact) continue;

    try {
      await syncHubSpotContactToWix(instanceId, contact, {
        source: 'hubspot',
        trigger: evt.subscriptionType ?? 'webhook',
        entityId: hubspotId,
      });
    } catch (err) {
      safeLog('webhook_sync_error', {
        instanceId,
        hubspotId,
        error: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  return new Response('OK', { status: 200 });
};
