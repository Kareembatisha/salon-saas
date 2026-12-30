import { SOCIAL_FIELDS, SupportInfo } from '../model/support.model';

export const CONTACT_FIELDS = ['phone', 'whatsapp', 'email', 'addressAr', 'addressEn', 'mapUrl'] as const;

export type ContactKey = (typeof CONTACT_FIELDS)[number] | (typeof SOCIAL_FIELDS)[number];
export type ContactDraft = Record<ContactKey, string>;

export const CONTACT_LIMITS = { phone: 20, email: 256, address: 300, url: 500 } as const;

const PHONE = /^\+?[0-9][0-9\s-]*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LINK = /^https?:\/\/\S+$/i;

/** What is wrong with a field. An empty one is simply hidden from customers, so it is fine. */
export function contactError(key: ContactKey, raw: string): { key: 'PHONE' | 'EMAIL' | 'URL' | 'LONG'; max?: number } | null {
  const value = raw.trim();
  if (!value) return null;
  const kind = key === 'phone' || key === 'whatsapp' ? 'phone' : key === 'email' ? 'email' : key === 'addressAr' || key === 'addressEn' ? 'address' : 'url';
  const max = CONTACT_LIMITS[kind];
  if (value.length > max) return { key: 'LONG', max };
  if (kind === 'phone') return PHONE.test(value) ? null : { key: 'PHONE' };
  if (kind === 'email') return EMAIL.test(value) ? null : { key: 'EMAIL' };
  return kind === 'url' && !LINK.test(value) ? { key: 'URL' } : null;
}

export function toDraft(info: SupportInfo): ContactDraft {
  const all: Record<string, string | null> = { ...info, ...info.social, social: null };
  return Object.fromEntries([...CONTACT_FIELDS, ...SOCIAL_FIELDS].map((key) => [key, all[key] ?? ''])) as ContactDraft;
}

/** An emptied field is sent as null, so it disappears from the app. */
export function toSupportInfo(draft: ContactDraft): SupportInfo {
  const value = (key: ContactKey) => draft[key].trim() || null;
  return {
    ...Object.fromEntries(CONTACT_FIELDS.map((key) => [key, value(key)])),
    social: Object.fromEntries(SOCIAL_FIELDS.map((key) => [key, value(key)])),
  } as SupportInfo;
}
