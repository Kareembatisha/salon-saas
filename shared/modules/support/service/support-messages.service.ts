import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { MessagesQuery, SupportMessage } from '../model/support-message.model';
import { SUPPORT_MESSAGES_REPOSITORY } from '../repository/support-messages.repository';

@Injectable({ providedIn: 'root' })
export class SupportMessagesService extends ListService<SupportMessage, MessagesQuery> {
  private readonly repository = inject(SUPPORT_MESSAGES_REPOSITORY);

  protected fetch(query: MessagesQuery) {
    return this.repository.messages(query);
  }

  markHandled(...ids: number[]) {
    return this.mutate(this.repository.markHandled(ids), 'SUPPORT_MESSAGES.HANDLED', true);
  }

  delete(...ids: number[]) {
    return this.mutate(this.repository.deleteMessages(ids), 'SUPPORT_MESSAGES.DELETED', true);
  }
}
