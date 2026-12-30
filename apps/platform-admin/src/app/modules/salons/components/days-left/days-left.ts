import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SalonStatus } from '../../model/salon.model';
import { dayForm, daysBetween } from '../../utils/days';

/** The same window the home page calls «about to stop». */
const SOON_DAYS = 7;
const RUNNING = [SalonStatus.Trial, SalonStatus.Active, SalonStatus.Grace];

/** «باقي 3 أيام» under an end date that is close; nothing otherwise. */
@Component({
  selector: 'app-days-left',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `
    @if (days() !== null) {
      <small [class.is-urgent]="days()! <= 3">{{ 'DAYS.LEFT_' + form() | translate: { count: days() } }}</small>
    }
  `,
  styleUrl: './days-left.scss',
})
export class DaysLeft {
  readonly status = input.required<SalonStatus>();
  readonly endsAt = input<string | null>(null);

  protected readonly days = computed(() => {
    const end = this.endsAt();
    if (!end || !RUNNING.includes(this.status())) return null;
    const days = daysBetween(new Date(), end);
    return days >= 0 && days <= SOON_DAYS ? days : null;
  });
  protected readonly form = computed(() => dayForm(this.days() ?? 0));
}
