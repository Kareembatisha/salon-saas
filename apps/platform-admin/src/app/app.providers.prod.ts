import { Provider } from '@angular/core';
import { AuthApiRepository } from '@shared/modules/auth/repository/auth-api.repository';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';
import { OverviewApiRepository } from './modules/overview/repository/overview-api.repository';
import { OVERVIEW_REPOSITORY } from './modules/overview/repository/overview.repository';
import { RequestApiRepository } from './modules/requests/repository/request-api.repository';
import { REQUEST_REPOSITORY } from './modules/requests/repository/request.repository';
import { SalonApiRepository } from './modules/salons/repository/salon-api.repository';
import { SALON_REPOSITORY } from './modules/salons/repository/salon.repository';
import { SupportMessagesApiRepository } from '@shared/modules/support/repository/support-messages-api.repository';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { ProfileApiRepository } from '@shared/modules/profile/repository/profile-api.repository';
import { PROFILE_REPOSITORY } from '@shared/modules/profile/repository/profile.repository';

/** Production: the real API. No mock may be imported here. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: AUTH_REPOSITORY, useClass: AuthApiRepository },
  { provide: OVERVIEW_REPOSITORY, useClass: OverviewApiRepository },
  { provide: REQUEST_REPOSITORY, useClass: RequestApiRepository },
  { provide: SALON_REPOSITORY, useClass: SalonApiRepository },
  { provide: SUPPORT_MESSAGES_REPOSITORY, useClass: SupportMessagesApiRepository },
  { provide: PROFILE_REPOSITORY, useClass: ProfileApiRepository },
];
