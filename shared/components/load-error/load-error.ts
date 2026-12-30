import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { State } from '../state/state';

/** The one look for something that could not be read. Projected actions sit beside «retry». */
@Component({
  selector: 'sp-load-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, State],
  template: `
    <sp-state
      tone="error"
      [heading]="heading() || ('COMMON.LOAD_ERROR_TITLE' | translate)"
      [text]="'COMMON.LOAD_ERROR_TEXT' | translate"
    >
      <span class="sp-header-actions">
        <p-button [label]="'COMMON.RETRY' | translate" (onClick)="retry.emit()" />
        <ng-content />
      </span>
    </sp-state>
  `,
  styles: ':host { display: contents; }',
})
export class LoadError {
  /** Only when the usual title would not say what failed. */
  readonly heading = input('');
  readonly retry = output<void>();
}
