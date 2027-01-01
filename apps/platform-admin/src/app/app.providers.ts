import { Provider } from '@angular/core';
import { MOCK_MESSAGES } from '@shared/mock/mock-responses';
import { MOCK_MESSAGES_AR } from './mock/mock-messages';
import { AuthMockRepository } from './modules/auth/repository/auth-mock.repository';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';
import { OverviewMockRepository } from './modules/overview/repository/overview-mock.repository';
import { OVERVIEW_REPOSITORY } from './modules/overview/repository/overview.repository';
import { RequestMockRepository } from './modules/requests/repository/request-mock.repository';
import { REQUEST_REPOSITORY } from './modules/requests/repository/request.repository';
import { SalonMockRepository } from './modules/salons/repository/salon-mock.repository';
import { SALON_REPOSITORY } from './modules/salons/repository/salon.repository';
import { SupportMessagesMockRepository } from '@shared/modules/support/repository/support-messages-mock.repository';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { ProfileMockRepository } from './modules/profile/repository/profile-mock.repository';
import { PROFILE_REPOSITORY } from '@shared/modules/profile/repository/profile.repository';

/** Development and tests: mocked data. `app.providers.prod.ts` must list the same tokens. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: MOCK_MESSAGES, useValue: MOCK_MESSAGES_AR },
  { provide: AUTH_REPOSITORY, useClass: AuthMockRepository },
  { provide: OVERVIEW_REPOSITORY, useClass: OverviewMockRepository },
  { provide: REQUEST_REPOSITORY, useClass: RequestMockRepository },
  { provide: SALON_REPOSITORY, useClass: SalonMockRepository },
  { provide: SUPPORT_MESSAGES_REPOSITORY, useClass: SupportMessagesMockRepository },
  { provide: PROFILE_REPOSITORY, useClass: ProfileMockRepository },
];
