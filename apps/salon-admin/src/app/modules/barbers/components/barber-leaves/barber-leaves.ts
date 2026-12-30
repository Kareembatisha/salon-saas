import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, output, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { DateField } from '@shared/components/date-field/date-field';
import { LoadError } from '@shared/components/load-error/load-error';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { TextField } from '@shared/components/text-field/text-field';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { cairoToday, fromIsoDay, toIsoDay } from '@shared/utils/date';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { translations } from '@shared/core/i18n/translations';
import { BarberTimeOff } from '../../model/barber.model';
import { BarbersService } from '../../service/barbers.service';
import { LeaveForm, LeaveWhen, leavePayload, nextDay } from '../../utils/leave-payload';

/** One barber's leave: what is coming, and adding or removing it. */
@Component({
  selector: 'app-barber-leaves',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, TranslatePipe, ButtonModule, DateField, FormActions, TextField, LoadError, Skeleton],
  templateUrl: './barber-leaves.html',
  styleUrl: './barber-leaves.scss',
})
export class BarberLeaves {
  private readonly service = inject(BarbersService);
  private readonly feedback = inject(FeedbackService);
  private readonly t = translations();
  private readonly when_ = dateLabels();

  readonly barberId = input.required<number>();
  readonly barberName = input.required<string>();
  /** Something was saved: today's sheet may have changed. */
  readonly changed = output<void>();

  protected readonly options: LeaveWhen[] = ['today', 'tomorrow', 'days', 'hours'];
  protected readonly adding = signal(false);
  protected readonly saving = signal(false);
  protected readonly leaves = signal<BarberTimeOff[]>([]);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);

  protected readonly when = signal<LeaveWhen | null>(null);
  protected readonly fromDate = signal<Date | null>(null);
  protected readonly toDate = signal<Date | null>(null);
  protected readonly fromTime = signal<Date | null>(null);
  protected readonly toTime = signal<Date | null>(null);
  protected readonly reason = signal('');

  /** Soonest first. */
  protected readonly rows = computed(() =>
    [...this.leaves()]
      .sort((a, b) => `${a.fromDate}${a.startTime ?? ''}`.localeCompare(`${b.fromDate}${b.startTime ?? ''}`))
      .map((leave) => ({ id: leave.id, when: this.label(leave), reason: leave.reason })),
  );
  protected readonly choices = computed(() => {
    const today = cairoToday();
    return this.options.map((value) => ({
      value,
      hint:
        value === 'today'
          ? this.longDay(today)
          : value === 'tomorrow'
            ? this.longDay(nextDay(today))
            : this.t('BARBERS.WHEN_HINT_' + value),
    }));
  });
  private readonly form = computed<LeaveForm>(() => ({
    when: this.when(),
    fromDate: toIsoDay(this.fromDate()),
    toDate: toIsoDay(this.toDate()),
    fromTime: this.fromTime(),
    toTime: this.toTime(),
    reason: this.reason(),
  }));
  // Both are about the form as it was sent: changing it takes them away.
  protected readonly conflict = linkedSignal({ source: this.form, computation: () => false });
  protected readonly problem = linkedSignal({ source: this.form, computation: () => '' });
  /** What saving will do, once the form says enough. */
  protected readonly summary = computed(() => {
    const leave = leavePayload(this.form(), cairoToday());
    if (typeof leave === 'string') return '';
    const name = this.barberName();
    const day = this.longDay(leave.fromDate);
    if (leave.startTime && leave.endTime) {
      return this.t('BARBERS.SUMMARY_TIMES', { name, day, from: this.when_.clock(leave.startTime), to: this.when_.clock(leave.endTime) });
    }
    return leave.fromDate === leave.toDate
      ? this.t('BARBERS.SUMMARY_DAY', { name, day })
      : this.t('BARBERS.SUMMARY_RANGE', { name, from: day, to: this.longDay(leave.toDate) });
  });

  constructor() {
    effect(() => {
      this.barberId();
      untracked(() => {
        this.adding.set(false);
        this.leaves.set([]);
        this.loading.set(true);
        this.load();
      });
    });
  }

  protected start(): void {
    this.when.set('today');
    this.fromDate.set(fromIsoDay(cairoToday()));
    this.toDate.set(fromIsoDay(cairoToday()));
    this.fromTime.set(null);
    this.toTime.set(null);
    this.reason.set('');
    this.adding.set(true);
  }

  protected save(): void {
    if (this.saving()) return;
    const payload = leavePayload(this.form(), cairoToday());
    if (typeof payload === 'string') return this.problem.set(payload);

    this.saving.set(true);
    this.conflict.set(false);
    this.service.addTimeOff(this.barberId(), payload).subscribe({
      next: () => {
        this.adding.set(false);
        this.done('BARBERS.LEAVE_SAVED');
      },
      error: (error: { status?: number }) => {
        this.saving.set(false);
        // Bookings are in the way; the message itself is shown by the app.
        this.conflict.set(error.status === 409);
      },
    });
  }

  protected remove(id: number): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.service.deleteTimeOff(id).subscribe({
      next: () => this.done('BARBERS.LEAVE_DELETED'),
      error: () => this.saving.set(false),
    });
  }

  private done(message: string): void {
    this.saving.set(false);
    this.feedback.success(this.t(message));
    this.load();
    this.changed.emit();
  }

  protected load(): void {
    this.failed.set(false);
    this.service.leaves(this.barberId()).subscribe({
      next: (leaves) => {
        this.leaves.set(leaves);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  private label(leave: BarberTimeOff): string {
    const today = cairoToday();
    const day = (date: string) => {
      const near = date === today ? 'BARBERS.WHEN_today' : date === nextDay(today) ? 'BARBERS.WHEN_tomorrow' : null;
      return near ? `${this.t(near)} · ${this.longDay(date)}` : this.longDay(date);
    };
    if (leave.startTime && leave.endTime) {
      const from = this.when_.clock(leave.startTime);
      return this.t('BARBERS.LEAVE_TIMES', { day: day(leave.fromDate), from, to: this.when_.clock(leave.endTime) });
    }
    return leave.fromDate === leave.toDate
      ? day(leave.fromDate)
      : this.t('BARBERS.LEAVE_RANGE', { from: day(leave.fromDate), to: day(leave.toDate) });
  }

  private longDay(date: string): string {
    // Noon, so no time zone moves it to another day.
    return this.when_.long(`${date}T12:00:00Z`);
  }
}
