import { collectionDefinition, COLLECTION_SUFFIX } from '../../../backend/wix/collections';

export const collectionIdSuffix = COLLECTION_SUFFIX.UtmSessions;

export default collectionDefinition(collectionIdSuffix, 'UTM Sessions', 'sessionId', [
  { type: 'TEXT', displayName: 'Session ID', key: 'sessionId' },
  { type: 'TEXT', displayName: 'Instance ID', key: 'instanceId' },
  { type: 'TEXT', displayName: 'UTM Source', key: 'utmSource' },
  { type: 'TEXT', displayName: 'UTM Medium', key: 'utmMedium' },
  { type: 'TEXT', displayName: 'UTM Campaign', key: 'utmCampaign' },
  { type: 'TEXT', displayName: 'UTM Term', key: 'utmTerm' },
  { type: 'TEXT', displayName: 'UTM Content', key: 'utmContent' },
  { type: 'TEXT', displayName: 'Page URL', key: 'pageUrl' },
  { type: 'TEXT', displayName: 'Referrer', key: 'referrer' },
  { type: 'DATETIME', displayName: 'Captured At', key: 'capturedAt' },
]);
