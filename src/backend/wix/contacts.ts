import { auth } from '@wix/essentials';
import { contacts, extendedFields } from '@wix/crm';

export type WixContact = {
  _id?: string;
  revision?: number;
  _updatedDate?: Date | string | null;
  info?: Record<string, unknown>;
  primaryInfo?: { email?: string; phone?: string };
  [key: string]: unknown;
};

export type WixContactInfo = Record<string, unknown>;

const elevatedGetContact = auth.elevate(contacts.getContact);
const elevatedUpdateContact = auth.elevate(contacts.updateContact);
const elevatedCreateContact = auth.elevate(contacts.createContact);
const elevatedQueryContacts = auth.elevate(contacts.queryContacts);
const elevatedFindOrCreateField = auth.elevate(extendedFields.findOrCreateExtendedField);
const elevatedQueryExtendedFields = auth.elevate(extendedFields.queryExtendedFields);

let hubspotFieldKey: string | null = null;

export async function ensureHubSpotExtendedField(): Promise<string> {
  if (hubspotFieldKey) return hubspotFieldKey;
  const result = await elevatedFindOrCreateField('hubspotContactId', 'TEXT');
  hubspotFieldKey = result.field?.key ?? 'hubspotContactId';
  return hubspotFieldKey;
}

export async function getWixContact(contactId: string): Promise<WixContact> {
  return elevatedGetContact(contactId, { fieldsets: ['FULL'] }) as Promise<WixContact>;
}

export async function updateWixContact(contactId: string, info: WixContactInfo): Promise<WixContact> {
  const existing = await getWixContact(contactId);
  const revision = existing.revision ?? 0;
  const result = await elevatedUpdateContact(contactId, info, revision);
  return (result.contact ?? existing) as WixContact;
}

export async function createWixContact(info: WixContactInfo) {
  return elevatedCreateContact(info, { allowDuplicates: true });
}

export async function findWixContactByEmail(email: string): Promise<WixContact | null> {
  const result = await elevatedQueryContacts()
    .eq('primaryInfo.email', email)
    .limit(1)
    .find();
  return (result.items?.[0] ?? null) as WixContact | null;
}

export async function listWixFieldMetadata() {
  const standard = [
    { key: 'email', label: 'Email', source: 'standard' as const },
    { key: 'firstName', label: 'First Name', source: 'standard' as const },
    { key: 'lastName', label: 'Last Name', source: 'standard' as const },
    { key: 'phone', label: 'Phone', source: 'standard' as const },
    { key: 'company', label: 'Company', source: 'standard' as const },
  ];

  const extended = await elevatedQueryExtendedFields().find();
  const extendedFieldsList = (extended.items ?? []).map((f) => ({
    key: f.key ?? '',
    label: f.displayName ?? f.key ?? '',
    source: 'extended' as const,
  }));

  return [...standard, ...extendedFieldsList];
}

export function extractWixFieldValue(contact: Record<string, unknown>, fieldKey: string): unknown {
  const info = (contact.info ?? contact) as Record<string, unknown>;
  if (fieldKey === 'email') {
    return (info.primaryEmail as { email?: string })?.email
      ?? (contact.primaryInfo as { email?: string })?.email
      ?? (info.emails as Array<{ email?: string }>)?.[0]?.email;
  }
  if (fieldKey === 'firstName') {
    return (info.name as { first?: string })?.first ?? info.firstName;
  }
  if (fieldKey === 'lastName') {
    return (info.name as { last?: string })?.last ?? info.lastName;
  }
  if (fieldKey === 'phone') {
    return (info.phones as Array<{ phone?: string }>)?.[0]?.phone
      ?? (contact.primaryInfo as { phone?: string })?.phone;
  }
  if (fieldKey === 'company') {
    return (info.company as { name?: string })?.name ?? info.company;
  }

  const extended = info.extendedFields as Record<string, { value?: unknown }> | undefined;
  if (extended?.[fieldKey]) return extended[fieldKey].value;
  return undefined;
}

export function getWixUpdatedMs(contact: Record<string, unknown>): number | undefined {
  const updated = contact._updatedDate ?? contact.updatedDate ?? contact.lastUpdated;
  if (!updated) return undefined;
  return new Date(String(updated)).getTime();
}
