import type { APIRoute } from 'astro';
import { auth } from '@wix/essentials';
import { upsertByFilter } from '../../../backend/wix/data-store';

type UtmPayload = {
  sessionId: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  pageUrl?: string;
  referrer?: string;
};

export const POST: APIRoute = async ({ request }) => {
  let body: UtmPayload;
  try {
    body = await request.json() as UtmPayload;
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  if (!body.sessionId) {
    return new Response('sessionId required', { status: 400 });
  }

  let instanceId: string | undefined;
  try {
    const tokenInfo = await auth.getTokenInfo();
    instanceId = tokenInfo.instanceId;
  } catch {
    instanceId = request.headers.get('x-wix-instance-id') ?? undefined;
  }

  if (!instanceId) {
    return new Response('OK', { status: 200 });
  }

  await upsertByFilter(
    'UtmSessions',
    { instanceId, sessionId: body.sessionId },
    {
      instanceId,
      sessionId: body.sessionId,
      utmSource: body.utmSource ?? '',
      utmMedium: body.utmMedium ?? '',
      utmCampaign: body.utmCampaign ?? '',
      utmTerm: body.utmTerm ?? '',
      utmContent: body.utmContent ?? '',
      pageUrl: body.pageUrl ?? '',
      referrer: body.referrer ?? '',
      capturedAt: new Date().toISOString(),
    },
  );

  return new Response('OK', { status: 200 });
};
