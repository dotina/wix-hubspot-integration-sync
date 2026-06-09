# Wix App Permissions & Environment Variables

## Required Wix App Permissions

Configure these in the Wix App Dashboard → Permissions before testing:

| Scope ID | Purpose |
|----------|---------|
| `SCOPE.DC-CONTACTS.READ-CONTACTS` | Read contacts for sync and metadata |
| `SCOPE.DC-CONTACTS.MANAGE-CONTACTS` | Create/update contacts (HubSpot → Wix) |
| `SCOPE.DC-CONTACTS.MANAGE-EX-FIELDS` | `findOrCreateExtendedField` for `hubspotContactId` |
| `SCOPE.DC-FORMS.READ-SUBMISSIONS` | `submissions.onSubmissionCreated` event |
| `SCOPE.DC-DATA.READ-DATA-ITEMS` | Read app-owned Wix Data collections |
| `SCOPE.DC-DATA.MANAGE-DATA-ITEMS` | Write app-owned Wix Data collections |

## Required App Dependencies

- **CMS** — required for data-collections extension
- **Wix Forms & Payments** (`wix_forms`) — required for form submission events

## Environment Variables

### Public (`.env.local` for local dev)

```bash
PUBLIC_HUBSPOT_CLIENT_ID=your-hubspot-client-id
```

### Secrets (Wix CLI — never commit)

```bash
wix env set HUBSPOT_CLIENT_SECRET <your-hubspot-client-secret>
wix env set TOKEN_ENCRYPTION_KEY <64-char-hex-string>
wix env pull   # sync secrets for local dev
```

Generate a 32-byte encryption key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### HubSpot App Configuration

- **Redirect URI:** `https://<your-app-id>.wix.run/api/auth/hubspot/callback`
- **Webhook URL:** `https://<your-app-id>.wix.run/api/webhooks/hubspot`
- **Scopes:** `crm.objects.contacts.read`, `crm.objects.contacts.write`, `crm.schemas.contacts.read`, `oauth`
- **Webhook subscriptions:** `contact.creation`, `contact.propertyChange`
