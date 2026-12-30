import { Provider } from '@angular/core';
import { MOCK_MESSAGES } from '@shared/mock/mock-responses';
import { MOCK_MESSAGES_AR } from './mock/mock-messages';
import { AuthMockRepository } from './modules/auth/repository/auth-mock.repository';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';
import { StatisticsMockRepository } from './modules/overview/repository/statistics-mock.repository';
import { STATISTICS_REPOSITORY } from './modules/overview/repository/statistics.repository';
import { SalonMockRepository } from './modules/salons/repository/salon-mock.repository';
import { SALON_REPOSITORY } from './modules/salons/repository/salon.repository';
import { PlanMockRepository } from './modules/plans/repository/plan-mock.repository';
import { PLAN_REPOSITORY } from './modules/plans/repository/plan.repository';
import { InvoiceMockRepository } from './modules/invoices/repository/invoice-mock.repository';
import { INVOICE_REPOSITORY } from './modules/invoices/repository/invoice.repository';
import { SupportMessagesMockRepository } from '@shared/modules/support/repository/support-messages-mock.repository';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { ProfileMockRepository } from './modules/profile/repository/profile-mock.repository';
import { PROFILE_REPOSITORY } from '@shared/modules/profile/repository/profile.repository';

/** Development and tests: mocked data. `app.providers.prod.ts` must list the same tokens. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: MOCK_MESSAGES, useValue: MOCK_MESSAGES_AR },
  { provide: AUTH_REPOSITORY, useClass: AuthMockRepository },
  { provide: STATISTICS_REPOSITORY, useClass: StatisticsMockRepository },
  { provide: SALON_REPOSITORY, useClass: SalonMockRepository },
  { provide: PLAN_REPOSITORY, useClass: PlanMockRepository },
  { provide: INVOICE_REPOSITORY, useClass: InvoiceMockRepository },
  { provide: SUPPORT_MESSAGES_REPOSITORY, useClass: SupportMessagesMockRepository },
  { provide: PROFILE_REPOSITORY, useClass: ProfileMockRepository },
];
