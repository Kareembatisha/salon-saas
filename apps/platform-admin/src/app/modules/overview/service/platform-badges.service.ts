import { DestroyRef, Injectable, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, Subscription, catchError, forkJoin, merge, of, switchMap, timer } from 'rxjs';
import { NavBadges } from '@shared/layout/shell';
import { MessageStatus } from '@shared/modules/support/model/support-message.model';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { SupportMessagesService } from '@shared/modules/support/service/support-messages.service';
import { ApiResponse } from '@shared/model/api-response.model';
import { RequestStatus } from '../../requests/model/request.model';
import { REQUEST_REPOSITORY } from '../../requests/repository/request.repository';
import { RequestsService } from '../../requests/service/requests.service';
import { SalonsService } from '../../salons/service/salons.service';

const REFRESH_MS = 60_000;

/**
 * New join requests and new messages beside their sidebar entries. Both lists send
 * the count with any page, so one row of each is enough. Reads again every minute
 * and after a write that can change them; a failed read keeps the last number.
 */
@Injectable({ providedIn: 'root' })
export class PlatformBadges extends NavBadges {
  private readonly requests = inject(REQUEST_REPOSITORY);
  private readonly messages = inject(SUPPORT_MESSAGES_REPOSITORY);
  private readonly requestList = inject(RequestsService);
  private readonly salonList = inject(SalonsService);
  private readonly messageList = inject(SupportMessagesService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly state = signal<Readonly<Record<string, number>>>({});
  readonly counts = this.state.asReadonly();

  private readonly changed = new Subject<void>();
  private polling?: Subscription;

  constructor() {
    super();
    effect(() => {
      // A salon added from a request marks it joined.
      if (!this.requestList.busy() && !this.salonList.busy() && !this.messageList.busy()) untracked(() => this.changed.next());
    });
  }

  start(): void {
    this.stop();
    const one = { pageNumber: 1, pageSize: 1 };
    this.polling = merge(timer(0, REFRESH_MS), this.changed)
      .pipe(
        switchMap(() =>
          forkJoin({
            requests: this.requests.list({ ...one, status: RequestStatus.New }).pipe(catchError(() => of(null))),
            support: this.messages.messages({ ...one, status: MessageStatus.New }).pipe(catchError(() => of(null))),
          }),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ requests, support }) =>
        this.state.update((last) => ({
          requests: read(requests, 'newCount', last['requests']),
          support: read(support, 'newCount', last['support']),
        })),
      );
  }

  stop(): void {
    this.polling?.unsubscribe();
    this.polling = undefined;
    this.state.set({});
  }
}

const read = (response: ApiResponse<unknown> | null, key: string, last = 0): number =>
  response ? Number(response.meta?.additionalData?.[key] ?? 0) : last;
