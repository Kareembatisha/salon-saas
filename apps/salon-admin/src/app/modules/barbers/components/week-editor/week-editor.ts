import { ChangeDetectionStrategy, Component, inject, input, model, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '@shared/core/i18n/language.service';
import { WorkingHour } from '../../../branches/model/branch.model';
import { clockLabel, shortTime } from '../../../branches/utils/branch-hours';
import { BarberWorkingDay } from '../../model/barber.model';

/** Seven days. Empty times mean the branch's hours. */
@Component({
  selector: 'app-week-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './week-editor.html',
  styleUrl: './week-editor.scss',
})
export class WeekEditor {
  private readonly languages = inject(LanguageService);

  readonly days = model.required<BarberWorkingDay[]>();
  /** The branch's own week; empty while unknown. */
  readonly hours = input<WorkingHour[]>([]);
  /** Days opened for their own times, even before both are typed. */
  private readonly changing = signal<ReadonlySet<number>>(new Set());

  protected custom(day: BarberWorkingDay): boolean {
    return !!day.startTime || !!day.endTime || this.changing().has(day.dayOfWeek);
  }

  protected branchDay(dayOfWeek: number): WorkingHour | undefined {
    return this.hours().find((hour) => hour.dayOfWeek === dayOfWeek);
  }

  protected range({ openTime, closeTime }: WorkingHour): string {
    const clock = (time: string | null) => clockLabel(time, this.languages.language());
    return `${clock(openTime)} – ${clock(closeTime)}`;
  }

  /** Starts from the branch's times, so only the difference is typed. */
  protected change(dayOfWeek: number): void {
    this.changing.update((days) => new Set(days).add(dayOfWeek));
    const branch = this.branchDay(dayOfWeek);
    if (branch?.isOpen) this.patch(dayOfWeek, { startTime: shortTime(branch.openTime), endTime: shortTime(branch.closeTime) });
  }

  protected reset(dayOfWeek: number): void {
    this.changing.update((days) => new Set([...days].filter((day) => day !== dayOfWeek)));
    this.patch(dayOfWeek, { startTime: null, endTime: null });
  }

  protected toggle(dayOfWeek: number, isWorking: boolean): void {
    this.reset(dayOfWeek);
    this.patch(dayOfWeek, { isWorking });
  }

  protected patch(dayOfWeek: number, change: Partial<BarberWorkingDay>): void {
    this.days.update((days) => days.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, ...change } : day)));
  }

  protected short(time: string | null): string {
    return time?.slice(0, 5) ?? '';
  }
}
