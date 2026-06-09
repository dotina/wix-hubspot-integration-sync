import wixConfig from '../../../wix.config.json';

export async function createAppAccessToken(instanceId: string): Promise<string> {
  const appId = import.meta.env.WIX_APP_ID ?? wixConfig.appId;
  const appSecret = import.meta.env.WIX_APP_SECRET;
  if (!appId || !appSecret) {
    throw new Error('WIX_APP_ID and WIX_APP_SECRET are required for instance-scoped API calls');
  }

  const res = await fetch('https://www.wixapis.com/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: appId,
      client_secret: appSecret,
      instance_id: instanceId,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to create app access token: ${res.status}`);
  }

  const data = await res.json() as { access_token: string };
  return data.access_token;
}
