# API Plan — Wix ↔ HubSpot Integration

## Feature → Integration Mapping

| Feature | Wix / HubSpot Integration | Why |
|---------|--------------------------|-----|
| Wix → HubSpot | `@wix/crm` `contacts.onContactCreated` / `onContactUpdated` event extensions | Real-time outbound sync when Wix contacts change |
| HubSpot → Wix | HubSpot Webhooks (`contact.creation`, `contact.propertyChange`) → `POST /api/webhooks/hubspot` | Inbound sync without polling |
| External ID mapping | Wix `extendedFields.findOrCreateExtendedField('hubspotContactId')` + `ContactSyncMap` collection | Official 2-way sync pattern + app-level ledger |
| Field mapping UI | HubSpot Properties API + Wix Extended Fields API + standard contact fields | Dynamic dropdowns without hardcoded fields |
| Form capture | `@wix/forms` `submissions.onSubmissionCreated` + HubSpot Search/Create/Update | Wix Forms app event (not Velo) |
| UTM attribution | Embedded script + `UtmSessions` collection + HubSpot contact properties | Bridge UTMs from page visit to form submit |
| Auth | HubSpot OAuth 2.0; Wix `httpClient.fetchWithAuth` + `auth.getTokenInfo` | No API keys/tokens in browser |
| Secrets | Wix CLI `wix env set` secret server variables | Secure HubSpot client secret storage |

## HTTP Endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/auth/hubspot/start` | Wix user (`fetchWithAuth`) | Begin OAuth flow |
| GET | `/api/auth/hubspot/callback` | Public (HubSpot redirect) | Complete OAuth, store encrypted tokens |
| POST | `/api/auth/hubspot/disconnect` | Wix user | Disconnect HubSpot, delete tokens |
| GET | `/api/auth/hubspot/status` | Wix user | Connection status (no tokens exposed) |
| GET | `/api/metadata/wix-fields` | Wix user | Wix field dropdown options |
| GET | `/api/metadata/hubspot-properties` | Wix user | HubSpot property dropdown options |
| GET/PUT | `/api/mappings` | Wix user | Read/save field mappings |
| POST | `/api/webhooks/hubspot` | HubSpot signature v3 | Inbound contact sync |
| POST | `/api/utm/capture` | Public | Store UTM session data |

## Sync Engine

1. **Loop guard** — ignore HubSpot webhooks tagged `last_sync_source=wix_app` within 5s echo window; dedup identical payloads within 30s via `SyncLedger`
2. **Conflict resolution** — last-updated-wins comparing Wix `updatedDate` vs HubSpot `lastmodifieddate`
3. **Transforms** — `none`, `trim`, `lowercase` per mapping row
4. **Outbound tagging** — HubSpot properties `last_sync_source`, `sync_correlation_id`, `wix_contact_id`

## Data Collections (Wix Data)

| Collection | Purpose |
|------------|---------|
| `HubSpotConnection` | Connection state; maps `portalId` → `instanceId` |
| `HubSpotTokens` | AES-encrypted OAuth tokens (ADMIN-only) |
| `FieldMappings` | User-configurable sync rules |
| `ContactSyncMap` | Wix ↔ HubSpot ID mapping + timestamps |
| `SyncLedger` | Dedup / loop prevention |
| `OAuthState` | CSRF state for OAuth |
| `UtmSessions` | UTM bridge between embedded script and form handler |
