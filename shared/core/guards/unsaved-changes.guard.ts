import { CanDeactivateFn } from '@angular/router';

export interface HasUnsavedChanges {
  canLeave(): boolean | Promise<boolean>;
}

/** Pages without unsaved work leave freely. */
export const unsavedChangesGuard: CanDeactivateFn<Partial<HasUnsavedChanges>> = (component) => component.canLeave?.() ?? true;
