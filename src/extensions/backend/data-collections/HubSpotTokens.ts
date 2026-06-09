import { collectionDefinition, COLLECTION_SUFFIX } from '../../../backend/wix/collections';

export const collectionIdSuffix = COLLECTION_SUFFIX.HubSpotTokens;

export default collectionDefinition(collectionIdSuffix, 'HubSpot Tokens', 'instanceId', [
  { type: 'TEXT', displayName: 'Instance ID', key: 'instanceId' },
  { type: 'TEXT', displayName: 'Access Token Enc', key: 'accessTokenEnc' },
  { type: 'TEXT', displayName: 'Refresh Token Enc', key: 'refreshTokenEnc' },
  { type: 'NUMBER', displayName: 'Expires At', key: 'expiresAt' },
  { type: 'NUMBER', displayName: 'Token Obtained At', key: 'tokenObtainedAt' },
]);
