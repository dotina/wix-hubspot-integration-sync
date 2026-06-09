import { collectionDefinition, COLLECTION_SUFFIX } from '../../../backend/wix/collections';

export const collectionIdSuffix = COLLECTION_SUFFIX.FieldMappings;

export default collectionDefinition(collectionIdSuffix, 'Field Mappings', 'wixFieldKey', [
  { type: 'TEXT', displayName: 'Instance ID', key: 'instanceId' },
  { type: 'TEXT', displayName: 'Wix Field Key', key: 'wixFieldKey' },
  { type: 'TEXT', displayName: 'Wix Field Label', key: 'wixFieldLabel' },
  { type: 'TEXT', displayName: 'HubSpot Property', key: 'hubspotProperty' },
  { type: 'TEXT', displayName: 'Direction', key: 'direction' },
  { type: 'TEXT', displayName: 'Transform', key: 'transform' },
]);
