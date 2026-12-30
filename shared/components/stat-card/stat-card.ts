import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { SkeletonModule } from 'primeng/skeleton';

/** One headline number. */
@Component({
  selector: 'sp-stat-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SkeletonModule],
  template: `
    <span class="label">{{ label() }}</span>
    @if (loading()) {
      <p-skeleton width="6rem" height="1.5rem" />
    } @else {
      <strong class="value">{{ value() }}</strong>
    }
    @if (hint()) {
      <span class="hint" [class.hint--good]="hintTone() === 'good'" [class.hint--bad]="hintTone() === 'bad'">{{ hint() }}</span>
    }
  `,
  styleUrl: './stat-card.scss',
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input('');
  /** Colours a hint that says whether a change is welcome. */
  readonly hintTone = input<'good' | 'bad'>();
  readonly loading = input(false, { transform: booleanAttribute });
}
