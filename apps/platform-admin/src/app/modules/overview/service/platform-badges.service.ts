import { DestroyRef, Injectable, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, Subscription, catchError, forkJoin, merge, of, switchMap, timer } from 'rxjs';
import { NavBadges } from '@shared/layout/shell';
import { MessageStatus } from '@shared/modules/support/model/support-message.model';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { SupportMessagesService } from '@shared/modules/support/service/support-messages.service';
import { ApiResponse } from '@shared/model/api-response.model';
import { SalonStatus } from '../../salons/model/salon.model';
import { SALON_REPOSITORY } from '../../salons/repository/salon.repository';
import { SalonsService } from '../../salons/service/salons.service';

const REFRESH_MS = 60_000;

/**
 * Sign-up requests and new messages beside their sidebar entries. Both lists send
 * the count with any page, so one row of each is enough. Reads again every minute
 * and after a write on either list; a failed read keeps the last number.
 */
@Injectable({ providedIn: 'root' })
export class PlatformBadges extends NavBadges {
  private readonly salons = inject(SALON_REPOSITORY);
  private readonly messages = inject(SUPPORT_MESSAGES_REPOSITORY);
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
      if (!this.salonList.busy() && !this.messageList.busy()) untracked(() => this.changed.next());
    });
  }

  start(): void {
    this.stop();
    const one = { pageNumber: 1, pageSize: 1 };
    this.polling = merge(timer(0, REFRESH_MS), this.changed)
      .pipe(
        switchMap(() =>
          forkJoin({
            salons: this.salons.list({ ...one, status: SalonStatus.Pending }).pipe(catchError(() => of(null))),
            support: this.messages.messages({ ...one, status: MessageStatus.New }).pipe(catchError(() => of(null))),
          }),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ salons, support }) =>
        this.state.update((last) => ({
          salons: read(salons, 'pendingCount', last['salons']),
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
