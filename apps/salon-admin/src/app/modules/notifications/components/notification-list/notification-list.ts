import { ChangeDetectionStrategy, Component, OnInit, inject, linkedSignal, output } from '@angular/core';
import { LoadError } from '@shared/components/load-error/load-error';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SkeletonModule } from 'primeng/skeleton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { State } from '@shared/components/state/state';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { LanguageService } from '@shared/core/i18n/language.service';
import { NotificationItem, NotificationState } from '../../model/notification.model';
import { DesktopNotificationsService } from '../../service/desktop-notifications.service';
import { NotificationsService } from '../../service/notifications.service';
import { lookOf } from '../../utils/notification-look';
import { targetOf } from '../../utils/notification-target';
import { sentAt } from '../../utils/notification-time';

@Component({
  selector: 'app-notification-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, SkeletonModule, ToggleSwitchModule, State, StatusBadge, LoadError],
  templateUrl: './notification-list.html',
  styleUrl: './notification-list.scss',
})
export class NotificationList implements OnInit {
  protected readonly service = inject(NotificationsService);
  protected readonly desktop = inject(DesktopNotificationsService);
  private readonly router = inject(Router);
  private readonly languages = inject(LanguageService);

  readonly opened = output<void>();

  protected readonly lookOf = lookOf;
  protected readonly NotificationState = NotificationState;
  /** The switch flips itself on click, so it is told the real answer once the browser has given one. */
  protected readonly desktopOn = linkedSignal(() => this.desktop.on());

  /** «قبل دقيقتين»: how long ago, in the biggest unit that fits. */
  protected ago(createdAt: string): string {
    // A browser clock running behind must not read "in a minute".
    const minutes = Math.min(0, Math.round((sentAt(createdAt).getTime() - Date.now()) / 60_000));
    const format = new Intl.RelativeTimeFormat(`${this.languages.language()}-u-nu-latn`, { numeric: 'auto' });
    if (minutes > -60) return format.format(minutes, 'minute');
    const hours = Math.round(minutes / 60);
    return hours > -24 ? format.format(hours, 'hour') : format.format(Math.round(hours / 24), 'day');
  }

  protected branchOf(item: NotificationItem): string | null {
    return this.languages.language() === 'ar' ? item.branchNameAr : item.branchNameEn;
  }

  ngOnInit(): void {
    this.service.load();
  }

  protected async toggleDesktop(wanted: boolean): Promise<void> {
    this.desktopOn.set(wanted);
    await this.desktop.toggle();
    this.desktopOn.set(this.desktop.on());
  }

  protected open(item: NotificationItem): void {
    if (!item.isRead) this.service.markRead([item.id]);
    const target = targetOf(item);
    if (!target) return;
    this.opened.emit();
    void this.router.navigateByUrl(target);
  }
}
