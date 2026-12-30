import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { Review, ReviewsQuery } from '../model/review.model';
import { ReviewRepository } from './review.repository';

@Injectable({ providedIn: 'root' })
export class ReviewApiRepository implements ReviewRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/reviews`;

  list(query: ReviewsQuery) {
    return this.http.get<ApiResponse<Review[]>>(this.url, { params: toParams(query) });
  }

  hide(ids: number[], note?: string) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/hide`, { ids, note });
  }

  show(ids: number[]) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/show`, { ids });
  }

  dismissReports(ids: number[]) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/reports/dismiss`, { ids });
  }
}
