import { Injectable, WritableSignal, inject, signal } from '@angular/core';
import { SESSION_ADAPTER, storageKeys } from './session-adapter';

/** A signal that survives a reload of this tab, and is gone when the tab closes. */
function kept(key: string): WritableSignal<string> {
  let stored = '';
  try {
    stored = sessionStorage.getItem(key) ?? '';
  } catch {
    // Storage can be blocked; the flow then works until a reload.
  }
  const state = signal(stored);
  const set = state.set.bind(state);
  state.set = (value: string) => {
    set(value);
    try {
      if (value) sessionStorage.setItem(key, value);
      else sessionStorage.removeItem(key);
    } catch {
      // As above.
    }
  };
  return state;
}

/** What the three recovery steps hand to each other. */
@Injectable({ providedIn: 'root' })
export class PasswordRecovery {
  private readonly keys = storageKeys(inject(SESSION_ADAPTER).storagePrefix);
  readonly email = kept(this.keys.recoveryEmail);
  readonly token = kept(this.keys.recoveryToken);
  readonly changedAt = signal<Date | null>(null);

  clear(): void {
    this.email.set('');
    this.token.set('');
  }
}
