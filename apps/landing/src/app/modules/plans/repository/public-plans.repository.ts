import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { PublicPlan } from '../model/public-plan.model';

export interface IPublicPlansRepository {
  list(): Observable<ApiResponse<PublicPlan[]>>;
}

export const PUBLIC_PLANS_REPOSITORY = new InjectionToken<IPublicPlansRepository>('PUBLIC_PLANS_REPOSITORY');
