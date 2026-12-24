import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

/** A short state word on a tinted pill. Status colours do not follow the accent. */
@Component({
  selector: 'sp-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content />',
  styleUrl: './status-badge.scss',
  host: { '[attr.data-tone]': 'tone()' },
})
export class StatusBadge {
  readonly tone = input<StatusTone>('neutral');
}
