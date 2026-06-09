/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly HUBSPOT_CLIENT_ID?: string;
  readonly PUBLIC_HUBSPOT_CLIENT_ID?: string;
  readonly HUBSPOT_CLIENT_SECRET?: string;
  readonly TOKEN_ENCRYPTION_KEY?: string;
  readonly WIX_APP_ID?: string;
  readonly WIX_APP_SECRET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
