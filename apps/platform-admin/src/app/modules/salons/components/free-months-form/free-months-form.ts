import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TextField } from '@shared/components/text-field/text-field';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { toLatinDigits } from '@shared/utils/digits';
import { FREE_MONTHS, SalonListItem, SalonStatus } from '../../model/salon.model';
import { SalonsService } from '../../service/salons.service';
import { addMonths } from '../../utils/salon-status';

/** Months added to the trial or the paid period, with the new end date shown first. */
@Component({
  selector: 'app-free-months-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, ButtonModule, TextField],
  template: `
    <form class="sp-form" (submit)="$event.preventDefault(); submit()" novalidate>
      <sp-text-field ltr name="months" [label]="'SALONS.MONTHS' | translate" [error]="invalid() ? ('SALONS.MONTHS_INVALID' | translate) : ''" [ngModel]="text()" (ngModelChange)="text.set($event)" />
      @if (until(); as date) {
        <p class="sp-form__hint">{{ (salon().status === Status.Trial ? 'SALONS.TRIAL_UNTIL' : 'SALONS.PAID_UNTIL') | translate: { date } }}</p>
      }
      <div class="sp-header-actions">
        <p-button type="submit" [label]="'SALONS.GRANT' | translate" [disabled]="months() === null" [loading]="salons.busy()" />
        <p-button type="button" severity="secondary" [outlined]="true" [label]="'SALONS.BACK' | translate" (onClick)="done.emit(false)" />
      </div>
    </form>
  `,
})
export class FreeMonthsForm {
  protected readonly salons = inject(SalonsService);
  private readonly when = dateLabels();
  readonly salon = input.required<SalonListItem>();
  /** True when the months were added. */
  readonly done = output<boolean>();

  protected readonly Status = SalonStatus;
  protected readonly text = signal('1');
  /** Null while the box does not hold a whole number in range. */
  protected readonly months = computed(() => {
    const text = toLatinDigits(this.text()).trim();
    const value = Number(text);
    return /^\d+$/.test(text) && value >= FREE_MONTHS.min && value <= FREE_MONTHS.max ? value : null;
  });
  protected readonly invalid = computed(() => this.text().trim() !== '' && this.months() === null);
  protected readonly until = computed(() => {
    const months = this.months();
    const end = this.salon().endsAt;
    return months === null || !end ? '' : this.when.date(addMonths(end, months));
  });

  protected submit(): void {
    const months = this.months();
    if (months === null || this.salons.busy()) return;
    this.salons.grantFreeMonths(this.salon().id, months).subscribe((result) => result && this.done.emit(true));
  }
}
