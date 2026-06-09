export const COLLECTION_SUFFIX = {
  HubSpotConnection: 'HubSpotConnection',
  HubSpotTokens: 'HubSpotTokens',
  FieldMappings: 'FieldMappings',
  ContactSyncMap: 'ContactSyncMap',
  SyncLedger: 'SyncLedger',
  OAuthState: 'OAuthState',
  UtmSessions: 'UtmSessions',
} as const;

export type CollectionSuffix =
  (typeof COLLECTION_SUFFIX)[keyof typeof COLLECTION_SUFFIX];

const ADMIN_PERMS = {
  itemInsert: 'PRIVILEGED' as const,
  itemRead: 'PRIVILEGED' as const,
  itemRemove: 'PRIVILEGED' as const,
  itemUpdate: 'PRIVILEGED' as const,
};

export function collectionDefinition(
  idSuffix: string,
  displayName: string,
  displayField: string,
  fields: Array<{ type: 'TEXT' | 'NUMBER' | 'DATETIME' | 'BOOLEAN'; displayName: string; key: string }>,
) {
  return {
    idSuffix,
    displayName,
    displayField,
    fields,
    dataPermissions: ADMIN_PERMS,
    indexes: [],
    initialData: [],
  };
}
