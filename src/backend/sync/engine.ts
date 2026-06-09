const randomUUID = () => crypto.randomUUID();
import {
  createContact as hsCreate,
  updateContact as hsUpdate,
  searchContactByEmail,
  getContact as hsGetContact,
} from '../hubspot/client';
import { getConnection } from '../hubspot/oauth';
import {
  ensureHubSpotExtendedField,
  extractWixFieldValue,
  getWixUpdatedMs,
  createWixContact,
  updateWixContact,
  findWixContactByEmail,
  getWixContact,
  type WixContactInfo,
} from '../wix/contacts';
import { queryCollection, upsertByFilter } from '../wix/data-store';
import { safeLog } from '../logging/safe-logger';
import { applyTransform, hashPayload } from './transforms';
import { isIncomingNewer, parseDateMs } from './conflict';
import {
  shouldIgnoreDuplicate,
  shouldIgnoreInboundHubSpot,
  recordLedgerEntry,
} from './loop-guard';
import type { FieldMapping, SyncMeta } from './types';

const WIX_TO_HS: Record<string, string> = {
  email: 'email',
  firstName: 'firstname',
  lastName: 'lastname',
  phone: 'phone',
  company: 'company',
};

const HS_TO_WIX: Record<string, string> = {
  email: 'email',
  firstname: 'firstName',
  lastname: 'lastName',
  phone: 'phone',
  company: 'company',
};

async function loadMappings(instanceId: string): Promise<FieldMapping[]> {
  return queryCollection<FieldMapping>('FieldMappings', { instanceId });
}

function mapWixToHubSpot(
  contact: Record<string, unknown>,
  mappings: FieldMapping[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of mappings) {
    if (m.direction === 'hubspot_to_wix') continue;
    const value = extractWixFieldValue(contact, m.wixFieldKey);
    if (value == null || value === '') continue;
    const hsProp = m.hubspotProperty || WIX_TO_HS[m.wixFieldKey] || m.wixFieldKey;
    out[hsProp] = applyTransform(value, m.transform);
  }
  return out;
}

function mapHubSpotToWix(
  properties: Record<string, string | null | undefined>,
  mappings: FieldMapping[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of mappings) {
    if (m.direction === 'wix_to_hubspot') continue;
    const hsProp = m.hubspotProperty;
    const raw = properties[hsProp];
    if (raw == null || raw === '') continue;
    const wixKey = m.wixFieldKey || HS_TO_WIX[hsProp] || hsProp;
    out[wixKey] = applyTransform(raw, m.transform);
  }
  return out;
}

function buildWixInfo(fields: Record<string, string>): WixContactInfo {
  const info: WixContactInfo = {};
  if (fields.email) {
    info.emails = [{ email: fields.email }];
  }
  if (fields.firstName || fields.lastName) {
    info.name = { first: fields.firstName, last: fields.lastName };
  }
  if (fields.phone) {
    info.phones = [{ phone: fields.phone }];
  }
  if (fields.company) {
    info.company = fields.company;
  }
  return info;
}

export async function syncWixContactToHubSpot(
  instanceId: string,
  wixContact: Record<string, unknown>,
  meta: SyncMeta,
): Promise<void> {
  const start = Date.now();
  const connection = await getConnection(instanceId);
  if (!connection || connection.status !== 'connected') return;

  const wixContactId = String(meta.entityId ?? wixContact.id ?? wixContact._id ?? '');
  if (!wixContactId) return;

  const mappings = await loadMappings(instanceId);
  if (!mappings.some((m) => m.wixFieldKey === 'email' || m.hubspotProperty === 'email')) {
    safeLog('sync_skip', { instanceId, reason: 'no_email_mapping' });
    return;
  }

  const hsProps = mapWixToHubSpot(wixContact, mappings);
  const email = hsProps.email;
  if (!email) return;

  const correlationId = meta.correlationId ?? randomUUID();
  const payloadHash = hashPayload(hsProps);
  if (await shouldIgnoreDuplicate(instanceId, payloadHash)) {
    safeLog('sync_skip', { instanceId, reason: 'duplicate_payload' });
    return;
  }

  const syncMaps = await queryCollection<{
    _id?: string;
    wixContactId: string;
    hubspotContactId: string;
    hubspotUpdatedAt?: string;
  }>('ContactSyncMap', { instanceId, wixContactId });

  let hubspotId = syncMaps[0]?.hubspotContactId;
  const taggedProps = {
    ...hsProps,
    last_sync_source: 'wix_app',
    sync_correlation_id: correlationId,
    wix_contact_id: wixContactId,
  };

  if (hubspotId) {
    const existing = await hsGetContact(instanceId, hubspotId);
    const incomingMs = getWixUpdatedMs(wixContact);
    const existingMs = parseDateMs(existing?.properties?.lastmodifieddate);
    if (!isIncomingNewer(incomingMs, existingMs)) {
      safeLog('sync_skip', { instanceId, direction: 'wix_to_hubspot', reason: 'conflict' });
      return;
    }
    await hsUpdate(instanceId, hubspotId, taggedProps);
  } else {
    const found = await searchContactByEmail(instanceId, email);
    if (found) {
      hubspotId = found.id;
      await hsUpdate(instanceId, hubspotId, taggedProps);
    } else {
      const created = await hsCreate(instanceId, taggedProps);
      hubspotId = created.id;
    }
  }

  const hsFieldKey = await ensureHubSpotExtendedField();
  const fullContact = await getWixContact(wixContactId);
  const extended = (fullContact.info?.extendedFields ?? {}) as Record<string, { value?: string }>;
  if (!extended[hsFieldKey]?.value) {
    await updateWixContact(wixContactId, {
      extendedFields: { [hsFieldKey]: hubspotId },
    });
  }

  await upsertByFilter(
    'ContactSyncMap',
    { instanceId, wixContactId },
    {
      instanceId,
      wixContactId,
      hubspotContactId: hubspotId,
      lastSyncSource: 'wix',
      lastSyncAt: new Date().toISOString(),
      wixUpdatedAt: new Date(getWixUpdatedMs(wixContact) ?? Date.now()).toISOString(),
      hubspotUpdatedAt: new Date().toISOString(),
    },
  );

  await recordLedgerEntry(instanceId, correlationId, meta.source, 'wix_to_hubspot', payloadHash);
  safeLog('sync_ok', {
    instanceId,
    direction: 'wix_to_hubspot',
    trigger: meta.trigger,
    durationMs: Date.now() - start,
  });
}

export async function syncHubSpotContactToWix(
  instanceId: string,
  hubspotContact: { id: string; properties: Record<string, string | null | undefined> },
  meta: SyncMeta,
): Promise<void> {
  const start = Date.now();
  const connection = await getConnection(instanceId);
  if (!connection || connection.status !== 'connected') return;

  if (await shouldIgnoreInboundHubSpot(instanceId, hubspotContact.properties)) {
    safeLog('sync_skip', { instanceId, direction: 'hubspot_to_wix', reason: 'loop_guard' });
    return;
  }

  const mappings = await loadMappings(instanceId);
  const wixFields = mapHubSpotToWix(hubspotContact.properties, mappings);
  const email = wixFields.email ?? hubspotContact.properties.email ?? undefined;
  if (!email) return;

  const payloadHash = hashPayload(
    Object.fromEntries(Object.entries(wixFields).map(([k, v]) => [k, String(v)])),
  );
  if (await shouldIgnoreDuplicate(instanceId, payloadHash)) {
    safeLog('sync_skip', { instanceId, reason: 'duplicate_payload' });
    return;
  }

  const hubspotId = hubspotContact.id;
  const incomingMs = parseDateMs(hubspotContact.properties.lastmodifieddate);

  const syncMaps = await queryCollection<{
    _id?: string;
    wixContactId: string;
    hubspotContactId: string;
    wixUpdatedAt?: string;
  }>('ContactSyncMap', { instanceId, hubspotContactId: hubspotId });

  let wixContactId = syncMaps[0]?.wixContactId;
  const info = buildWixInfo(wixFields);
  const hsFieldKey = await ensureHubSpotExtendedField();
  info.extendedFields = { [hsFieldKey]: hubspotId };

  if (wixContactId) {
    const existing = await getWixContact(wixContactId);
    const existingMs = getWixUpdatedMs(existing);
    if (!isIncomingNewer(incomingMs, existingMs)) {
      safeLog('sync_skip', { instanceId, direction: 'hubspot_to_wix', reason: 'conflict' });
      return;
    }
    await updateWixContact(wixContactId, info);
  } else {
    const found = await findWixContactByEmail(email);
    if (found?._id) {
      wixContactId = found._id;
      const existingMs = getWixUpdatedMs(found);
      if (!isIncomingNewer(incomingMs, existingMs)) return;
      await updateWixContact(wixContactId, info);
    } else {
      const created = await createWixContact(info);
      wixContactId = created.contact?._id ?? '';
    }
  }

  if (!wixContactId) return;

  const correlationId = meta.correlationId ?? randomUUID();
  await upsertByFilter(
    'ContactSyncMap',
    { instanceId, hubspotContactId: hubspotId },
    {
      instanceId,
      wixContactId,
      hubspotContactId: hubspotId,
      lastSyncSource: 'hubspot',
      lastSyncAt: new Date().toISOString(),
      wixUpdatedAt: new Date().toISOString(),
      hubspotUpdatedAt: new Date(incomingMs ?? Date.now()).toISOString(),
    },
  );

  await recordLedgerEntry(instanceId, correlationId, meta.source, 'hubspot_to_wix', payloadHash);
  safeLog('sync_ok', {
    instanceId,
    direction: 'hubspot_to_wix',
    trigger: meta.trigger,
    durationMs: Date.now() - start,
  });
}
