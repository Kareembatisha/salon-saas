import { BRAND } from '@shared/brand/brand';

/** Production builds. Confirm both addresses once the hosting is decided. */
export const environment = {
  production: true,
  apiUrl: '/api/v1',
  salonLoginUrl: `https://app.${BRAND.domain}/login`,
  showPlaceholders: false,
};
