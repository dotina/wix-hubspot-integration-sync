import { collectionDefinition, COLLECTION_SUFFIX } from '../../../backend/wix/collections';

export const collectionIdSuffix = COLLECTION_SUFFIX.ContactSyncMap;

export default collectionDefinition(collectionIdSuffix, 'Contact Sync Map', 'wixContactId', [
  { type: 'TEXT', displayName: 'Instance ID', key: 'instanceId' },
  { type: 'TEXT', displayName: 'Wix Contact ID', key: 'wixContactId' },
  { type: 'TEXT', displayName: 'HubSpot Contact ID', key: 'hubspotContactId' },
  { type: 'TEXT', displayName: 'Last Sync Source', key: 'lastSyncSource' },
  { type: 'DATETIME', displayName: 'Last Sync At', key: 'lastSyncAt' },
  { type: 'DATETIME', displayName: 'Wix Updated At', key: 'wixUpdatedAt' },
  { type: 'DATETIME', displayName: 'HubSpot Updated At', key: 'hubspotUpdatedAt' },
]);
