# Test Cases & Code Coverage

Automated unit tests live next to backend modules (`*.test.ts`). Run them with:

```bash
npm test              # run all tests
npm run test:coverage # run with V8 coverage report
```

## Coverage map

| Module | Test file | What is covered |
|--------|-----------|-----------------|
| `sync/conflict.ts` | `conflict.test.ts` | Last-updated-wins conflict rule, date parsing |
| `sync/transforms.ts` | `transforms.test.ts` | Field transforms (`trim`, `lowercase`), payload hashing |
| `sync/mapping-validation.ts` | `mapping-validation.test.ts` | Mapping API validation rules |
| `sync/loop-guard.ts` | `loop-guard.test.ts` | Echo suppression, dedup window, ledger writes |
| `logging/safe-logger.ts` | `safe-logger.test.ts` | PII/token redaction in logs |
| `crypto/tokens.ts` | `tokens.test.ts` | AES-GCM encrypt/decrypt round-trip |
| `hubspot/webhook-verify.ts` | `webhook-verify.test.ts` | HubSpot v3 webhook signature verification |
| `hubspot/oauth.ts` + `config.ts` | `oauth.test.ts` | OAuth authorize URL and redirect URI |
| `wix/contacts.ts` | `contacts.test.ts` | Wix field extraction and update timestamps |
| `forms/submission.ts` | `submission.test.ts` | Email extraction from form payloads |

## Manual / integration scenarios

These flows depend on Wix Data, HubSpot APIs, and published site events. They are documented in the README test plan and should be verified manually or with E2E tests in a dev environment.

| # | Scenario | Steps | Expected |
|---|----------|-------|----------|
| 1 | OAuth connect | Dashboard → Connect HubSpot → complete OAuth | `HubSpotConnection.status=connected`; tokens only in `HubSpotTokens` |
| 2 | OAuth disconnect | Dashboard → Disconnect | Tokens deleted; status `disconnected` |
| 3 | Mapping save (valid) | Field Mapping → add email + name rows → Save | 200 OK; mappings persisted |
| 4 | Mapping save (invalid) | Save without email mapping | 400 `Email mapping is required` |
| 5 | Mapping duplicate property | Map two Wix fields to same HubSpot property | 400 duplicate property error |
| 6 | Wix → HubSpot create | Create Wix contact with mapped email | HubSpot contact created; `ContactSyncMap` row; extended field set |
| 7 | Wix → HubSpot update | Update mapped field in Wix | HubSpot property updated once |
| 8 | HubSpot → Wix update | Update mapped property in HubSpot | Wix contact updated once |
| 9 | Loop prevention | Single edit in either system | No ping-pong; inbound echo ignored within 5s |
| 10 | Duplicate payload | Re-send identical sync payload within 30s | Second sync skipped (`duplicate_payload`) |
| 11 | Conflict (stale) | Push older timestamp than remote | Sync skipped (`conflict`) |
| 12 | Form + UTM | Visit `?utm_source=test`, submit Wix form | HubSpot contact has `utm_source=test` |
| 13 | Webhook auth | POST webhook without valid signature | 401/403 |
| 14 | API auth | Call `/api/mappings` without Wix session | 403 Forbidden |
| 15 | Security | Inspect browser network tab during OAuth | No HubSpot tokens in responses |

## Suggested future automated coverage

- **Sync engine** (`sync/engine.ts`): mock HubSpot client + Wix data store; assert create/update/skip paths.
- **Form push** (`forms/submission.ts`): mock HubSpot client; assert UTM properties on create/update.
- **API routes** (`pages/api/*`): HTTP-level tests with mocked `requireUserInstance`.
