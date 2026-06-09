import { collectionDefinition, COLLECTION_SUFFIX } from '../../../backend/wix/collections';

export const collectionIdSuffix = COLLECTION_SUFFIX.OAuthState;

export default collectionDefinition(collectionIdSuffix, 'OAuth State', 'state', [
  { type: 'TEXT', displayName: 'State', key: 'state' },
  { type: 'TEXT', displayName: 'Instance ID', key: 'instanceId' },
  { type: 'DATETIME', displayName: 'Expires At', key: 'expiresAt' },
]);
