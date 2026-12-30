import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { NotificationItem, NotificationsQuery } from '../model/notification.model';

export interface NotificationRepository {
  list(query: NotificationsQuery): Observable<ApiResponse<NotificationItem[]>>;
  unreadCount(branchId?: number): Observable<ApiResponse<{ unreadCount: number }>>;
  markRead(ids?: number[], branchId?: number): Observable<ApiResponse<null>>;
}

export const NOTIFICATION_REPOSITORY = new InjectionToken<NotificationRepository>('NOTIFICATION_REPOSITORY');
