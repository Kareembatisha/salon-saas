import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

/** A short state word on a tinted pill. Status colours do not follow the accent. */
@Component({
  selector: 'sp-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content />',
  styleUrl: './status-badge.scss',
  host: { '[attr.data-tone]': 'tone()', '[class.no-dot]': '!dot()' },
})
export class StatusBadge {
  readonly tone = input<StatusTone>('neutral');
  /** Off for figures, or when an icon stands in its place. */
  readonly dot = input(true);
}
