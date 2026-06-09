# Wix ↔ HubSpot Sync

A pure Wix CLI app that connects HubSpot via OAuth, provides a dashboard field-mapping UI, implements bi-directional contact sync with loop prevention, and forwards Wix form submissions to HubSpot with UTM attribution.

## Features

- **HubSpot OAuth** — connect/disconnect from the Wix dashboard; tokens encrypted at rest in Wix Data
- **Field mapping UI** — configure Wix ↔ HubSpot field sync rules without code changes
- **Bi-directional contact sync** — Wix CRM events → HubSpot; HubSpot webhooks → Wix
- **Loop prevention** — correlation IDs, payload hashing, and sync source tagging
- **Form capture** — Wix Forms submissions pushed to HubSpot with UTM attribution
- **UTM tracking** — embedded script captures UTM params on every page visit

## Prerequisites

- Wix Developer account
- HubSpot developer app with OAuth credentials
- Node.js 18+

See [PERMISSIONS.md](./PERMISSIONS.md) for required Wix scopes, app dependencies, and environment variables.

## Setup

1. **Register the app** (replace placeholder `appId` in `wix.config.json`):

   ```bash
   cd wix-hubspot-sync
   npm install
   wix login
   wix app create   # or link to existing app
   ```

2. **Configure environment:**

   ```bash
   cp .env.example .env.local
   # Edit .env.local with PUBLIC_HUBSPOT_CLIENT_ID

   wix env set HUBSPOT_CLIENT_SECRET <secret>
   wix env set TOKEN_ENCRYPTION_KEY <64-char-hex>
   wix env pull
   ```

3. **Configure HubSpot app:**
   - Redirect URI: `https://<app-id>.wix.run/api/auth/hubspot/callback`
   - Webhook URL: `https://<app-id>.wix.run/api/webhooks/hubspot`
   - Scopes: `crm.objects.contacts.read`, `crm.objects.contacts.write`, `crm.schemas.contacts.read`, `oauth`

4. **Add app dependencies** in Wix App Dashboard: CMS + Wix Forms & Payments

5. **Add permissions** — see [PERMISSIONS.md](./PERMISSIONS.md)

## Development

```bash
npm run dev        # local development
npm run typecheck  # TypeScript check
npm run release    # create new app version (required before event testing)
```

> Backend events only fire on a **published site** after `npm run release`. Editor preview does not trigger events.

## Dashboard Pages

| Page | Route | Purpose |
|------|-------|---------|
| HubSpot Connection | `/` | Connect/disconnect HubSpot |
| Field Mapping | `/field-mapping` | Configure sync field rules |

## API Documentation

See [docs/API_PLAN.md](./docs/API_PLAN.md) for the full integration API plan.

## Test Plan

| Scenario | Expected |
|----------|----------|
| OAuth connect | `HubSpotConnection.status=connected`; tokens only in `HubSpotTokens` |
| OAuth disconnect | Tokens deleted; status disconnected |
| Mapping save | Persisted; duplicate HubSpot property rejected |
| Wix → HubSpot create | HubSpot contact created; `ContactSyncMap` + extended field set |
| Wix → HubSpot update | HubSpot property updated once |
| HubSpot → Wix update | Wix contact updated once |
| Loop prevention | Single edit → no ping-pong |
| Form + UTM | Visit `?utm_source=test`, submit form → HubSpot contact has `utm_source=test` |
| Security | No HubSpot tokens in browser network responses |

## Project Structure

```
src/
├── extensions/          # Dashboard pages, events, data collections, embedded script
├── pages/api/           # Astro HTTP endpoints (OAuth, mappings, webhooks, UTM)
└── backend/             # Shared sync engine, HubSpot client, Wix helpers
```

## Submission

- GitHub repo with this README
- `docs/API_PLAN.md`
- Working app installed on a Wix dev site with HubSpot test portal connected
