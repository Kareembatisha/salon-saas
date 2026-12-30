import { ContactDraft } from './support-info';
import { SOCIAL_FIELDS } from '../model/support.model';

export interface ContactPreview {
  rows: { key: 'phone' | 'whatsapp' | 'email'; value: string }[];
  address: string;
  hasMap: boolean;
  socials: string[];
  /** Left empty, so the app does not show them. */
  hidden: string[];
  /** The language whose address is empty while the other one is filled. */
  missingAddress: 'ar' | 'en' | null;
}

/** What the customer app will show for the details being typed. */
export function contactPreview(draft: ContactDraft, lang: string): ContactPreview {
  const text = (key: keyof ContactDraft) => draft[key].trim();
  const ar = text('addressAr');
  const en = text('addressEn');
  const rows = (['phone', 'whatsapp', 'email'] as const).map((key) => ({ key, value: text(key) }));
  return {
    rows: rows.filter((row) => row.value),
    address: lang === 'en' ? en : ar,
    hasMap: !!text('mapUrl'),
    socials: SOCIAL_FIELDS.filter((key) => text(key)),
    hidden: [...(['phone', 'whatsapp', 'email', 'mapUrl'] as const), ...SOCIAL_FIELDS].filter((key) => !text(key)),
    missingAddress: ar && !en ? 'en' : en && !ar ? 'ar' : null,
  };
}
