import { Provider } from '@angular/core';
import { PUBLIC_PLANS_REPOSITORY } from './modules/plans/repository/public-plans.repository';
import { PublicPlansMockRepository } from './modules/plans/repository/public-plans-mock.repository';
import { SALON_REQUEST_REPOSITORY } from './modules/signup/repository/salon-request.repository';
import { SalonRequestMockRepository } from './modules/signup/repository/salon-request-mock.repository';

/** Development: mocks. Keep the same tokens in `app.providers.prod.ts`. */
export const DATA_PROVIDERS: Provider[] = [
  { provide: PUBLIC_PLANS_REPOSITORY, useClass: PublicPlansMockRepository },
  { provide: SALON_REQUEST_REPOSITORY, useClass: SalonRequestMockRepository },
];
