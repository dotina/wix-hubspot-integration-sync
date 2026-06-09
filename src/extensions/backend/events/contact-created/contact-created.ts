import { contacts } from '@wix/crm';
import { syncWixContactToHubSpot } from '../../../../backend/sync/engine';

export default contacts.onContactCreated(async (event) => {
  const instanceId = event.metadata.instanceId;
  if (!instanceId) return;

  const contact = event.entity as Record<string, unknown>;
  await syncWixContactToHubSpot(instanceId, contact, {
    source: 'wix',
    trigger: 'create',
    entityId: event.entity._id,
  });
});
