import { describe, expect, it } from 'vitest';
import { verifyHubSpotSignatureV3 } from './webhook-verify';

async function signPayload(
  clientSecret: string,
  uri: string,
  rawBody: string,
  timestamp: string,
): Promise<string> {
  const source = `POST${uri}${rawBody}${timestamp}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(clientSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(source));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

describe('verifyHubSpotSignatureV3', () => {
  it('accepts a valid signature', async () => {
    const clientSecret = 'test-client-secret';
    const uri = 'https://app.example.com/api/webhooks/hubspot';
    const rawBody = '{"events":[]}';
    const timestamp = String(Date.now());
    const signature = await signPayload(clientSecret, uri, rawBody, timestamp);

    const headers = new Headers({
      'x-hubspot-signature-v3': signature,
      'x-hubspot-request-timestamp': timestamp,
      'x-hubspot-signature-uri': uri,
    });

    await expect(verifyHubSpotSignatureV3(headers, rawBody, clientSecret)).resolves.toBeUndefined();
  });

  it('rejects missing signature headers', async () => {
    await expect(
      verifyHubSpotSignatureV3(new Headers(), '{}', 'secret'),
    ).rejects.toThrow('Missing HubSpot signature headers');
  });

  it('rejects stale timestamps', async () => {
    const headers = new Headers({
      'x-hubspot-signature-v3': 'invalid',
      'x-hubspot-request-timestamp': String(Date.now() - 600_000),
    });
    await expect(
      verifyHubSpotSignatureV3(headers, '{}', 'secret'),
    ).rejects.toThrow('HubSpot webhook timestamp out of range');
  });

  it('rejects invalid signatures', async () => {
    const headers = new Headers({
      'x-hubspot-signature-v3': 'bad-signature',
      'x-hubspot-request-timestamp': String(Date.now()),
      'x-hubspot-signature-uri': 'https://app.example.com/api/webhooks/hubspot',
    });
    await expect(
      verifyHubSpotSignatureV3(headers, '{}', 'secret'),
    ).rejects.toThrow('Invalid HubSpot webhook signature');
  });
});
