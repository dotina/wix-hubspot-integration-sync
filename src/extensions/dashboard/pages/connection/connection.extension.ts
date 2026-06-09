import { extensions } from '@wix/astro/builders';

export default extensions.dashboardPage({
  id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  title: 'HubSpot Connection',
  routePath: '',
  component: './extensions/dashboard/pages/connection/connection.tsx',
});
