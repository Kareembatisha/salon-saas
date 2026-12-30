import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { MessagesQuery, SupportMessage } from '../model/support-message.model';

export interface SupportMessagesRepository {
  /** `meta.additionalData` holds `newCount`. */
  messages(query: MessagesQuery): Observable<ApiResponse<SupportMessage[]>>;
  markHandled(ids: number[]): Observable<ApiResponse<null>>;
  deleteMessages(ids: number[]): Observable<ApiResponse<null>>;
}

export const SUPPORT_MESSAGES_REPOSITORY = new InjectionToken<SupportMessagesRepository>('SUPPORT_MESSAGES_REPOSITORY');

/** Where the messages live under the API: the platform serves them under its own path. */
export const SUPPORT_MESSAGES_PATH = new InjectionToken<string>('SUPPORT_MESSAGES_PATH', {
  providedIn: 'root',
  factory: () => '/support/messages',
});
