import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { MessagesQuery, SupportMessage } from '../model/support-message.model';
import { SUPPORT_MESSAGES_PATH, SupportMessagesRepository } from './support-messages.repository';

@Injectable({ providedIn: 'root' })
export class SupportMessagesApiRepository implements SupportMessagesRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}${inject(SUPPORT_MESSAGES_PATH)}`;

  messages(query: MessagesQuery) {
    return this.http.get<ApiResponse<SupportMessage[]>>(this.url, { params: toParams(query) });
  }

  markHandled(ids: number[]) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/handled`, { ids });
  }

  deleteMessages(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
