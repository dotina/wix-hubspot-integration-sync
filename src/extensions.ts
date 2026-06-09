import { app } from '@wix/astro/builders';
import connectionPage from './extensions/dashboard/pages/connection/connection.extension';
import fieldMappingPage from './extensions/dashboard/pages/field-mapping/field-mapping.extension';
import dataCollections from './extensions/backend/data-collections/data-collections.extension';
import contactCreated from './extensions/backend/events/contact-created/contact-created.extension';
import contactUpdated from './extensions/backend/events/contact-updated/contact-updated.extension';
import submissionCreated from './extensions/backend/events/submission-created/submission-created.extension';
import utmTracker from './extensions/site/embedded-scripts/utm-tracker/utm-tracker.extension';

export default app()
  .use(connectionPage)
  .use(fieldMappingPage)
  .use(dataCollections)
  .use(contactCreated)
  .use(contactUpdated)
  .use(submissionCreated)
  .use(utmTracker);
