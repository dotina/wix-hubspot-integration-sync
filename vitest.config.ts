import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    env: {
      TOKEN_ENCRYPTION_KEY:
        '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
      PUBLIC_HUBSPOT_CLIENT_ID: 'test-client-id',
      HUBSPOT_CLIENT_SECRET: 'test-client-secret',
    },
  },
});
