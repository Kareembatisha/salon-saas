import { InjectionToken } from '@angular/core';
import { AuthAccess, AuthUser } from '../model/auth.model';

/** Who is signed in and what they may do: what is kept across reloads. */
export type StoredAuth = AuthAccess & { user: AuthUser };

/**
 * What differs between the dashboards once someone is signed in. Each app provides
 * one under `SESSION_ADAPTER`; signing in itself is the same for all of them.
 */
export interface SessionAdapter {
  /** Starts every storage key, so two dashboards on one domain never share a sign-in. */
  readonly storagePrefix: string;
  /** False: the account belongs somewhere else, and is not signed in here. */
  accepts(access: AuthAccess): boolean;
  /** Fills what the layout and the pages read. */
  apply(auth: StoredAuth): void;
  forget(): void;
}

export const SESSION_ADAPTER = new InjectionToken<SessionAdapter>('SESSION_ADAPTER');

export const storageKeys = (prefix: string) => ({
  access: `${prefix}-access-token`,
  refresh: `${prefix}-refresh-token`,
  session: `${prefix}-session`,
  recoveryEmail: `${prefix}-recovery-email`,
  recoveryToken: `${prefix}-recovery-token`,
});
