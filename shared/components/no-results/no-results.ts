import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { State } from '../state/state';

/** A search or filter matched nothing; unlike an empty list, the way out is to clear it. */
@Component({
  selector: 'sp-no-results',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonModule, State, TranslatePipe],
  template: `
    <sp-state icon="pi pi-search" [heading]="'COMMON.NO_RESULTS' | translate" [text]="'COMMON.NO_RESULTS_HINT' | translate">
      <p-button severity="secondary" [outlined]="true" [label]="'COMMON.CLEAR_SEARCH' | translate" (onClick)="cleared.emit()" />
    </sp-state>
  `,
})
export class NoResults {
  readonly cleared = output<void>();
}
