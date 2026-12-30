import { BRAND } from '@shared/brand/brand';

/** Opens a chat with the platform, the first message already written. */
export function whatsappUrl(message: string, number: string = BRAND.contact.whatsapp): string {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}
