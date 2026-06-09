import { collectionDefinition, COLLECTION_SUFFIX } from '../../../backend/wix/collections';

export const collectionIdSuffix = COLLECTION_SUFFIX.HubSpotConnection;

export default collectionDefinition(collectionIdSuffix, 'HubSpot Connection', 'instanceId', [
  { type: 'TEXT', displayName: 'Instance ID', key: 'instanceId' },
  { type: 'TEXT', displayName: 'Portal ID', key: 'portalId' },
  { type: 'TEXT', displayName: 'Account Name', key: 'accountName' },
  { type: 'TEXT', displayName: 'Status', key: 'status' },
  { type: 'DATETIME', displayName: 'Connected At', key: 'connectedAt' },
]);
