import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { PublicPlan } from '../model/public-plan.model';
import { IPublicPlansRepository } from './public-plans.repository';

@Injectable()
export class PublicPlansApiRepository implements IPublicPlansRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/public/plans`;

  list() {
    return this.http.get<ApiResponse<PublicPlan[]>>(this.url);
  }
}
