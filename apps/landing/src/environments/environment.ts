/** Development builds. There is no SaaS backend yet, so the data is mocked. */
export const environment = {
  production: false,
  apiUrl: '/api/v1',
  /** The salon dashboard's sign-in page: «دخول المحل» goes there. */
  salonLoginUrl: 'http://localhost:4200/login',
  /** Placeholder testimonials are for the team's eyes only. */
  showPlaceholders: true,
};
