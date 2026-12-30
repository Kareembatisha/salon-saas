import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';

/** The end of every form: cancel, and submit. */
@Component({
  selector: 'sp-form-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule],
  template: `
    <p-button type="button" severity="secondary" [outlined]="true" [label]="'COMMON.CANCEL' | translate" (onClick)="cancelled.emit()" />
    <p-button type="submit" [label]="submitLabel()" [loading]="busy()" [disabled]="disabled()" />
  `,
  host: { '[class.wide]': 'wide()' },
  // Cancel first, then submit, as drawn; side by side and equal on a phone. Wide: submit takes the rest of the row.
  styles: ':host { display: flex; flex-wrap: wrap; gap: 8px; padding-block-start: 16px; } :host(.wide) > p-button:last-child { display: grid; flex: 1; } @media (max-width: 767px) { :host > p-button { display: grid; flex: 1; } }',
})
export class FormActions {
  readonly submitLabel = input.required<string>();
  readonly busy = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly wide = input(false, { transform: booleanAttribute });
  readonly cancelled = output<void>();
}
