import { Injectable, computed, signal } from '@angular/core';

export interface LocalizedName {
  ar: string;
  en: string;
}

/** A row of the header's account menu. */
export interface SessionFact {
  labelKey: string;
  value: LocalizedName;
  highlight?: boolean;
}

export interface Session {
  user: { name: LocalizedName; role: LocalizedName; email: string; phone: string };
  /** Whose dashboard this is: a salon, or the platform itself. */
  workspace: { name: LocalizedName; logoUrl: string | null };
  /** Shown after the role in the header, such as the salon's name. */
  place?: LocalizedName;
  facts: readonly SessionFact[];
  permissions: readonly string[];
}

/** What the layout shows about the signed-in user. The app's session adapter fills it. */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly current = signal<Session | null>(null);
  readonly session = this.current.asReadonly();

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
