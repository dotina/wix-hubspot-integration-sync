import { describe, expect, it } from 'vitest';
import { decryptToken, encryptToken } from './tokens';

describe('token encryption', () => {
  it('round-trips access tokens', async () => {
    const plain = 'hs-access-token-abc123';
    const encrypted = await encryptToken(plain);
    expect(encrypted).not.toContain(plain);
    await expect(decryptToken(encrypted)).resolves.toBe(plain);
  });

  it('produces different ciphertext for the same plaintext', async () => {
    const plain = 'same-token';
    const a = await encryptToken(plain);
    const b = await encryptToken(plain);
    expect(a).not.toBe(b);
    await expect(decryptToken(a)).resolves.toBe(plain);
    await expect(decryptToken(b)).resolves.toBe(plain);
  });
});
