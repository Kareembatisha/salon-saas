export const SOCIAL_FIELDS = ['facebook', 'instagram', 'tiktok', 'x', 'youtube', 'snapchat'] as const;

export interface SupportInfo {
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  addressAr: string | null;
  addressEn: string | null;
  mapUrl: string | null;
  social: Record<(typeof SOCIAL_FIELDS)[number], string | null>;
}
