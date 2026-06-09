const randomUUID = () => crypto.randomUUID();
import { searchContactByEmail, createContact, updateContact } from '../hubspot/client';
import { getConnection } from '../hubspot/oauth';
import { queryCollection } from '../wix/data-store';
import { safeLog } from '../logging/safe-logger';
import { recordLedgerEntry } from '../sync/loop-guard';
import { hashPayload } from '../sync/transforms';
import type { UtmContext } from '../sync/types';

function getSubmissionField(
  submission: Record<string, unknown>,
  keys: string[],
): string | undefined {
  const fields = (submission.submissions ?? submission.fields ?? submission.data) as
    | Array<{ fieldKey?: string; key?: string; value?: string }>
    | Record<string, string>
    | undefined;

  if (Array.isArray(fields)) {
    for (const key of keys) {
      const match = fields.find((f) => f.fieldKey === key || f.key === key);
      if (match?.value) return String(match.value);
    }
  } else if (fields && typeof fields === 'object') {
    for (const key of keys) {
      const val = (fields as Record<string, string>)[key];
      if (val) return String(val);
    }
  }

  const contact = submission.contact as Record<string, unknown> | undefined;
  if (contact?.email) return String(contact.email);
  return undefined;
}

export function extractEmailFromSubmission(submission: Record<string, unknown>): string | undefined {
  return getSubmissionField(submission, ['email', 'contact_email', 'Email']);
}

export async function resolveUtmFromSession(
  submission: Record<string, unknown>,
  instanceId: string,
): Promise<UtmContext> {
  const sessionId =
    (submission.sessionId as string) ??
    (submission.metadata as { sessionId?: string })?.sessionId;
  if (!sessionId) return {};

  const rows = await queryCollection<{
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    utmContent?: string;
    pageUrl?: string;
    referrer?: string;
  }>('UtmSessions', { instanceId, sessionId });

  const row = rows[0];
  if (!row) return {};
  return {
    utmSource: row.utmSource,
    utmMedium: row.utmMedium,
    utmCampaign: row.utmCampaign,
    utmTerm: row.utmTerm,
    utmContent: row.utmContent,
    pageUrl: row.pageUrl,
    referrer: row.referrer,
  };
}

export async function pushFormSubmissionToHubSpot(
  instanceId: string,
  payload: {
    email?: string;
    fields?: unknown;
    utm: UtmContext;
    formName?: string;
    timestamp?: string;
  },
): Promise<void> {
  const connection = await getConnection(instanceId);
  if (!connection || connection.status !== 'connected') return;
  if (!payload.email) return;

  const properties: Record<string, string> = {
    email: payload.email,
    wix_original_source: 'Wix Website',
  };

  if (payload.utm.utmSource) properties.utm_source = payload.utm.utmSource;
  if (payload.utm.utmMedium) properties.utm_medium = payload.utm.utmMedium;
  if (payload.utm.utmCampaign) properties.utm_campaign = payload.utm.utmCampaign;
  if (payload.utm.utmTerm) properties.utm_term = payload.utm.utmTerm;
  if (payload.utm.utmContent) properties.utm_content = payload.utm.utmContent;
  if (payload.utm.pageUrl) properties.wix_page_url = payload.utm.pageUrl;
  if (payload.utm.referrer) properties.wix_referrer = payload.utm.referrer;

  const firstName = getSubmissionField(
    { submissions: payload.fields } as Record<string, unknown>,
    ['first_name', 'firstName', 'firstname'],
  );
  const lastName = getSubmissionField(
    { submissions: payload.fields } as Record<string, unknown>,
    ['last_name', 'lastName', 'lastname'],
  );
  if (firstName) properties.firstname = firstName;
  if (lastName) properties.lastname = lastName;

  const syncId = randomUUID();
  properties.last_sync_source = 'wix_app';
  properties.sync_correlation_id = syncId;

  const existing = await searchContactByEmail(instanceId, payload.email);
  if (existing) {
    await updateContact(instanceId, existing.id, properties);
  } else {
    await createContact(instanceId, properties);
  }

  const payloadHash = hashPayload(properties);
  await recordLedgerEntry(instanceId, syncId, 'form', 'form_to_hubspot', payloadHash);
  safeLog('form_push_ok', { instanceId, formName: payload.formName });
}
