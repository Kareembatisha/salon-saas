/**
 * The platform's identity, in one place: change the names here and `logo.svg` beside
 * this file, and every app follows. Both are placeholders until the team decides.
 */
export const BRAND = {
  name: { ar: 'كرسي', en: 'Kursi' },
  latin: 'Kursi',
  tagline: { ar: 'كل كرسي، وكل حجز، وكل فرع.', en: 'Every chair, every booking, every branch.' },
  /** Where a salon's public page lives: `<domain>/<slug>`. */
  domain: 'kursi.app',
  /** Served by every app from `shared/brand`. */
  logo: 'brand/logo.svg',
  /** The gold one the platform dashboard wears on its navy sidebar. */
  logoAccent: 'brand/logo-accent.svg',
  /** Icon and name together: for dark backgrounds, and for light ones. */
  wordmark: 'brand/wordmark.svg',
  wordmarkDark: 'brand/wordmark-dark.svg',
  /** Placeholders until the platform has a number and a mailbox. `whatsapp` is digits with the country code. */
  contact: { whatsapp: '201000000000', phone: '0100 000 0000', email: 'hello@kursi.example' },
} as const;
