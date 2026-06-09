import { extensions } from '@wix/astro/builders';
import hubSpotConnection from './HubSpotConnection';
import hubSpotTokens from './HubSpotTokens';
import fieldMappings from './FieldMappings';
import contactSyncMap from './ContactSyncMap';
import syncLedger from './SyncLedger';
import oauthState from './OAuthState';
import utmSessions from './UtmSessions';

export default extensions.dataCollections({
  id: 'c7bdcb61-9c98-45d5-8a1e-76ce89b407eb',
  name: 'HubSpot Sync Data',
  collections: [
    hubSpotConnection,
    hubSpotTokens,
    fieldMappings,
    contactSyncMap,
    syncLedger,
    oauthState,
    utmSessions,
  ],
});
