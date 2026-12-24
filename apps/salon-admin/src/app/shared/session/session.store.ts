import { Injectable, computed, signal } from '@angular/core';

export interface LocalizedName {
  ar: string;
  en: string;
}

export interface Session {
  user: { name: LocalizedName; role: LocalizedName; email: string; phone: string };
  salon: { name: LocalizedName; logoUrl: string | null; plan: LocalizedName };
  permissions: readonly string[];
  /** Sidebar badges, keyed by nav item id. */
  counters: Readonly<Record<string, number>>;
}

/** Who is signed in. The auth module will fill it; for now a mock does. */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly current = signal<Session | null>(null);
  readonly session = this.current.asReadonly();
  readonly counters = computed(() => this.current()?.counters ?? {});

  start(session: Session): void {
    this.current.set(session);
  }

  end(): void {
    this.current.set(null);
  }

  /** Hides what the user may not open. The API stays the real boundary. */
  can(permission: string): boolean {
    return this.current()?.permissions.includes(permission) ?? false;
  }
}
