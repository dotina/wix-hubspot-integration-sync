export type SyncDirection = 'wix_to_hubspot' | 'hubspot_to_wix' | 'bidirectional';
export type FieldTransform = 'none' | 'trim' | 'lowercase';

export type FieldMapping = {
  _id?: string;
  instanceId: string;
  wixFieldKey: string;
  wixFieldLabel: string;
  hubspotProperty: string;
  direction: SyncDirection;
  transform: FieldTransform;
};

export type SyncMeta = {
  source: 'wix' | 'hubspot' | 'form';
  trigger?: string;
  entityId?: string;
  correlationId?: string;
};

export type UtmContext = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  pageUrl?: string;
  referrer?: string;
};
