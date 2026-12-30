import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Review, ReviewsQuery } from '../model/review.model';

export interface ReviewRepository {
  /** `meta.additionalData` holds `reportedCount` among the tab counts. */
  list(query: ReviewsQuery): Observable<ApiResponse<Review[]>>;
  hide(ids: number[], note?: string): Observable<ApiResponse<null>>;
  show(ids: number[]): Observable<ApiResponse<null>>;
  dismissReports(ids: number[]): Observable<ApiResponse<null>>;
}

export const REVIEW_REPOSITORY = new InjectionToken<ReviewRepository>('REVIEW_REPOSITORY');
