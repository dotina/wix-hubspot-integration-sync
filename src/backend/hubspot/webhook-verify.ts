export async function verifyHubSpotSignatureV3(
  headers: Headers,
  rawBody: string,
  clientSecret: string,
): Promise<void> {
  const signature = headers.get('x-hubspot-signature-v3');
  const timestamp = headers.get('x-hubspot-request-timestamp');
  if (!signature || !timestamp) {
    throw new Error('Missing HubSpot signature headers');
  }

  const ts = Number(timestamp);
  if (Number.isNaN(ts) || Math.abs(Date.now() - ts) > 300_000) {
    throw new Error('HubSpot webhook timestamp out of range');
  }

  const method = 'POST';
  const uri = headers.get('x-hubspot-signature-uri') ?? '';
  const source = `${method}${uri}${rawBody}${timestamp}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(clientSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(source));
  const expected = btoa(String.fromCharCode(...new Uint8Array(sig)));

  if (expected !== signature) {
    throw new Error('Invalid HubSpot webhook signature');
  }
}
