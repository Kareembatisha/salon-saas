import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** An amount that reads first, its currency small beside it. */
@Component({
  selector: 'sp-money',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: '<strong>{{ amount() }}</strong><small>{{ \'COMMON.CURRENCY\' | translate }}</small>',
  styleUrl: './money.scss',
})
export class Money {
  readonly amount = input.required<number | string>();
}
