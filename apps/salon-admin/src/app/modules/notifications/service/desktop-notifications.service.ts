import { Injectable, computed, signal } from '@angular/core';

const ENABLED_KEY = 'sp_desktop_notifications';

/** The browser's own notifications (with the system's sound), off until the user turns them on. */
@Injectable({ providedIn: 'root' })
export class DesktopNotificationsService {
  readonly supported = typeof Notification !== 'undefined';
  private readonly enabled = signal(localStorage.getItem(ENABLED_KEY) === '1');
  private readonly permission = signal(this.supported ? Notification.permission : 'denied');

  readonly on = computed(() => this.enabled() && this.permission() === 'granted');
  readonly blocked = computed(() => this.permission() === 'denied');

  async toggle(): Promise<void> {
    if (this.on()) return this.set(false);
    this.permission.set(await Notification.requestPermission());
    this.set(this.permission() === 'granted');
  }

  show(title: string, body: string): void {
    if (this.on() && document.hidden) new Notification(title, { body });
  }

  private set(value: boolean): void {
    this.enabled.set(value);
    localStorage.setItem(ENABLED_KEY, value ? '1' : '0');
  }
}
