import { extensions } from '@wix/astro/builders';

export default extensions.embeddedScript({
  id: 'f6a7b8c9-d0e1-2345-fabc-456789012345',
  name: 'HubSpot UTM Tracker',
  placement: 'HEAD',
  scriptType: 'ANALYTICS',
  source: './extensions/site/embedded-scripts/utm-tracker/utm-tracker.js',
});
