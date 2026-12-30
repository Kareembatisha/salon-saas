import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { NotificationItem } from '../model/notification.model';
import { NOTIFICATION_REPOSITORY } from '../repository/notification.repository';
import { DesktopNotificationsService } from './desktop-notifications.service';

/** Until the hub is connected, the count is asked for again this often. */
const POLL_MS = 30_000;

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly repository = inject(NOTIFICATION_REPOSITORY);
  private readonly desktop = inject(DesktopNotificationsService);
  private branchId?: number;
  private newestId = 0;
  private request?: Subscription;

  constructor() {
    const timer = setInterval(() => this.poll(), POLL_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  private readonly _items = signal<NotificationItem[]>([]);
  private readonly _unread = signal(0);
  private readonly _loading = signal(false);
  private readonly _failed = signal(false);
  readonly items = this._items.asReadonly();
  readonly unread = this._unread.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly failed = this._failed.asReadonly();

  refresh(branchId?: number): void {
    if (branchId !== this.branchId) {
      this.newestId = 0;
      // Another branch's list would pass for this one's until it is loaded again.
      this._items.set([]);
    }
    this.branchId = branchId;
    this.repository.unreadCount(branchId).subscribe({ next: ({ data }) => this._unread.set(data?.unreadCount ?? 0), error: () => {} });
  }

  load(): void {
    this.request?.unsubscribe();
    this._loading.set(true);
    this._failed.set(false);
    this.request = this.repository.list({ pageNumber: 1, pageSize: 10, branchId: this.branchId }).subscribe({
      next: ({ data }) => {
        this._items.set(data ?? []);
        this._loading.set(false);
      },
      error: () => {
        this._failed.set(true);
        this._loading.set(false);
      },
    });
  }

  private poll(): void {
    this.refresh(this.branchId);
    if (!this.desktop.on()) return;
    this.repository.list({ pageNumber: 1, pageSize: 1, branchId: this.branchId }).subscribe({
      next: ({ data }) => {
        const latest = data?.[0];
        if (!latest) return;
        // The first answer only marks where "new" starts.
        if (this.newestId && latest.id > this.newestId && !latest.isRead) this.desktop.show(latest.title, latest.body);
        this.newestId = latest.id;
      },
      error: () => {},
    });
  }

  /** Without ids: everything in the selected branch. */
  markRead(ids?: number[]): void {
    this.repository.markRead(ids, this.branchId).subscribe(() => {
      this.refresh(this.branchId);
      this.load();
    });
  }
}
