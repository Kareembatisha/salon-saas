import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { NotificationItem, NotificationsQuery } from '../model/notification.model';
import { NotificationRepository } from './notification.repository';

@Injectable({ providedIn: 'root' })
export class NotificationApiRepository implements NotificationRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/notifications`;

  list(query: NotificationsQuery) {
    return this.http.get<ApiResponse<NotificationItem[]>>(this.url, { params: toParams(query) });
  }

  unreadCount(branchId?: number) {
    return this.http.get<ApiResponse<{ unreadCount: number }>>(`${this.url}/unread-count`, { params: toParams({ branchId }) });
  }

  markRead(ids?: number[], branchId?: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/read`, { ids, branchId });
  }
}
