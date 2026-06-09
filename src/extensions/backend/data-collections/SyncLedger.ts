import { collectionDefinition, COLLECTION_SUFFIX } from '../../../backend/wix/collections';

export const collectionIdSuffix = COLLECTION_SUFFIX.SyncLedger;

export default collectionDefinition(collectionIdSuffix, 'Sync Ledger', 'syncId', [
  { type: 'TEXT', displayName: 'Instance ID', key: 'instanceId' },
  { type: 'TEXT', displayName: 'Sync ID', key: 'syncId' },
  { type: 'TEXT', displayName: 'Source', key: 'source' },
  { type: 'TEXT', displayName: 'Direction', key: 'direction' },
  { type: 'TEXT', displayName: 'Payload Hash', key: 'payloadHash' },
  { type: 'DATETIME', displayName: 'Created At', key: 'createdAt' },
]);
