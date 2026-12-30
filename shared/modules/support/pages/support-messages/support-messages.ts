import { translations } from '@shared/core/i18n/translations';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { LoadError } from '@shared/components/load-error/load-error';
import { NoResults } from '@shared/components/no-results/no-results';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { RowAction } from '@shared/components/row-action/row-action';
import { State } from '@shared/components/state/state';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { MessageStatus, SupportMessage } from '../../model/support-message.model';
import { SupportMessagesService } from '../../service/support-messages.service';

@Component({
  selector: 'app-support-messages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NoResults, RouterLink, TranslatePipe, ButtonModule, PaginatorModule, ListToolbar, PageHeader, State, StatusBadge, RowAction, LoadError, Skeleton],
  templateUrl: './support-messages.html',
})
export class SupportMessages {
  /** The header's link to the app's contact-details page, when it has one. */
  readonly contact = input<{ link: string; labelKey: string }>();

  private readonly t = translations();
  protected readonly service = inject(SupportMessagesService);
  private readonly feedback = inject(FeedbackService);

  protected readonly Status = MessageStatus;
  protected readonly when = dateLabels();
  protected readonly tabs = [
    { key: 'COMMON.ALL', status: undefined },
    { key: 'SUPPORT_MESSAGES.NEW', status: MessageStatus.New },
    { key: 'SUPPORT_MESSAGES.DONE', status: MessageStatus.Handled },
  ];

  constructor() {
    this.service.load();
  }

  /** Each tab says its own thing when it has nothing. */
  protected emptyKey(): string {
    const status = this.service.query().status;
    return status === undefined ? 'SUPPORT_MESSAGES.EMPTY' : `SUPPORT_MESSAGES.EMPTY_${status}`;
  }

  protected turn({ page = 0 }: PaginatorState): void {
    this.service.setPage(page + 1);
  }

  protected async delete(row: SupportMessage): Promise<void> {
    if (await this.feedback.confirmDelete(row.customerName)) this.service.delete(row.id).subscribe();
  }

  protected readonly picked = signal<number[]>([]);

  protected pick(id: number, on: boolean): void {
    this.picked.update((ids) => (on ? [...ids, id] : ids.filter((item) => item !== id)));
  }

  protected handleMany(): void {
    this.service.markHandled(...this.picked()).subscribe(() => this.picked.set([]));
  }

  protected async removeMany(): Promise<void> {
    const what = this.t('COMMON.SELECTED_ITEMS', { count: this.picked().length });
    if (await this.feedback.confirmDelete(what)) this.service.delete(...this.picked()).subscribe(() => this.picked.set([]));
  }
}
