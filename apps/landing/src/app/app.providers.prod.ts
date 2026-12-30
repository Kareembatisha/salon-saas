import { Provider } from '@angular/core';
import { PUBLIC_PLANS_REPOSITORY } from './modules/plans/repository/public-plans.repository';
import { PublicPlansApiRepository } from './modules/plans/repository/public-plans-api.repository';
import { SALON_REQUEST_REPOSITORY } from './modules/signup/repository/salon-request.repository';
import { SalonRequestApiRepository } from './modules/signup/repository/salon-request-api.repository';

/** Production: the real API. No mock may be imported here. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: PUBLIC_PLANS_REPOSITORY, useClass: PublicPlansApiRepository },
  { provide: SALON_REQUEST_REPOSITORY, useClass: SalonRequestApiRepository },
];
