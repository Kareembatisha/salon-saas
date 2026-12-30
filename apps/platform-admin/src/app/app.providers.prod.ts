import { Provider } from '@angular/core';
import { AuthApiRepository } from '@shared/modules/auth/repository/auth-api.repository';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';
import { StatisticsApiRepository } from './modules/overview/repository/statistics-api.repository';
import { STATISTICS_REPOSITORY } from './modules/overview/repository/statistics.repository';
import { SalonApiRepository } from './modules/salons/repository/salon-api.repository';
import { SALON_REPOSITORY } from './modules/salons/repository/salon.repository';
import { PlanApiRepository } from './modules/plans/repository/plan-api.repository';
import { PLAN_REPOSITORY } from './modules/plans/repository/plan.repository';
import { InvoiceApiRepository } from './modules/invoices/repository/invoice-api.repository';
import { INVOICE_REPOSITORY } from './modules/invoices/repository/invoice.repository';
import { SupportMessagesApiRepository } from '@shared/modules/support/repository/support-messages-api.repository';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { ProfileApiRepository } from '@shared/modules/profile/repository/profile-api.repository';
import { PROFILE_REPOSITORY } from '@shared/modules/profile/repository/profile.repository';

/** Production: the real API. No mock may be imported here. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: AUTH_REPOSITORY, useClass: AuthApiRepository },
  { provide: STATISTICS_REPOSITORY, useClass: StatisticsApiRepository },
  { provide: SALON_REPOSITORY, useClass: SalonApiRepository },
  { provide: PLAN_REPOSITORY, useClass: PlanApiRepository },
  { provide: INVOICE_REPOSITORY, useClass: InvoiceApiRepository },
  { provide: SUPPORT_MESSAGES_REPOSITORY, useClass: SupportMessagesApiRepository },
  { provide: PROFILE_REPOSITORY, useClass: ProfileApiRepository },
];
