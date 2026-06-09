import { auth } from '@wix/essentials';
import { items } from '@wix/data';
import type { CollectionSuffix } from './collections';
import { collectionIdSuffix as hubSpotConnectionId } from '../../extensions/backend/data-collections/HubSpotConnection';
import { collectionIdSuffix as hubSpotTokensId } from '../../extensions/backend/data-collections/HubSpotTokens';
import { collectionIdSuffix as fieldMappingsId } from '../../extensions/backend/data-collections/FieldMappings';
import { collectionIdSuffix as contactSyncMapId } from '../../extensions/backend/data-collections/ContactSyncMap';
import { collectionIdSuffix as syncLedgerId } from '../../extensions/backend/data-collections/SyncLedger';
import { collectionIdSuffix as oauthStateId } from '../../extensions/backend/data-collections/OAuthState';
import { collectionIdSuffix as utmSessionsId } from '../../extensions/backend/data-collections/UtmSessions';

const SUFFIX_TO_ID: Record<CollectionSuffix, string> = {
  HubSpotConnection: hubSpotConnectionId,
  HubSpotTokens: hubSpotTokensId,
  FieldMappings: fieldMappingsId,
  ContactSyncMap: contactSyncMapId,
  SyncLedger: syncLedgerId,
  OAuthState: oauthStateId,
  UtmSessions: utmSessionsId,
};

function collectionId(suffix: CollectionSuffix): string {
  return SUFFIX_TO_ID[suffix];
}

const elevatedQuery = auth.elevate(items.query);
const elevatedInsert = auth.elevate(items.insert);
const elevatedUpdate = auth.elevate(items.update);
const elevatedRemove = auth.elevate(items.remove);

export async function queryCollection<T extends Record<string, unknown>>(
  suffix: CollectionSuffix,
  filter?: Record<string, unknown>,
): Promise<T[]> {
  let query = elevatedQuery(collectionId(suffix));
  if (filter) {
    for (const [key, value] of Object.entries(filter)) {
      query = query.eq(key, value);
    }
  }
  const result = await query.find();
  return (result.items ?? []) as unknown as T[];
}

export async function insertCollection<T extends Record<string, unknown>>(
  suffix: CollectionSuffix,
  item: T,
): Promise<T> {
  const result = await elevatedInsert(collectionId(suffix), item);
  return result as T;
}

export async function updateCollection<T extends Record<string, unknown>>(
  suffix: CollectionSuffix,
  item: T & { _id: string },
): Promise<T> {
  const result = await elevatedUpdate(collectionId(suffix), item);
  return result as T;
}

export async function removeCollection(
  suffix: CollectionSuffix,
  itemId: string,
): Promise<void> {
  await elevatedRemove(collectionId(suffix), itemId);
}

export async function upsertByFilter<T extends Record<string, unknown>>(
  suffix: CollectionSuffix,
  filter: Record<string, unknown>,
  item: T,
): Promise<T> {
  const existing = await queryCollection<T & { _id?: string }>(suffix, filter);
  if (existing.length > 0 && existing[0]._id) {
    return updateCollection(suffix, { ...item, _id: existing[0]._id });
  }
  return insertCollection(suffix, item);
}
