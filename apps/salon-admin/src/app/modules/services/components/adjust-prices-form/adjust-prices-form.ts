import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, output, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { startWith } from 'rxjs';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { SelectField } from '@shared/components/select-field/select-field';
import { branchOptions } from '../../../../shared/branch/branch-options';
import { localizedName } from '@shared/core/i18n/localized-name';
import { PRICE_MAX, ServiceListItem } from '../../model/service.model';
import { ServicesService } from '../../service/services.service';
import { applyPercentage, percentage } from '../../utils/service-price';

const PREVIEW_ROWS = 5;

/** Raise or lower every price of a branch at once. */
@Component({
  selector: 'app-adjust-prices-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // FormsModule gives the form its `ngSubmit`; without it the browser reloads the page.
  imports: [FormsModule, ReactiveFormsModule, TranslatePipe, FormActions, SelectField],
  templateUrl: './adjust-prices-form.html',
})
export class AdjustPricesForm {
  private readonly service = inject(ServicesService);

  readonly initialBranchId = input.required<number>();
  /** Only these services; empty for every priced service of the branch. */
  readonly serviceIds = input<number[]>([]);
  readonly done = output<void>();

  protected readonly busy = this.service.busy;
  protected readonly name = localizedName();
  protected readonly branches = branchOptions();
  protected readonly branchId = linkedSignal(() => this.initialBranchId());
  protected readonly change = new FormControl<number | null>(null, percentage);
  protected readonly submitted = signal(false);
  private readonly rows = signal<ServiceListItem[]>([]);
  private readonly value = toSignal(this.change.valueChanges.pipe(startWith(null)), { initialValue: null });

  private readonly preview = computed(() => {
    const change = this.value();
    if (change === null || this.change.invalid) return [];
    return this.rows().map((row) => ({ ...row, next: applyPercentage(row.pricing.price!, change) }));
  });
  protected readonly shown = computed(() => this.preview().slice(0, PREVIEW_ROWS));
  protected readonly more = computed(() => Math.max(0, this.preview().length - PREVIEW_ROWS));
  protected readonly count = computed(() => this.rows().length);
  protected readonly overLimit = computed(() => this.preview().some((row) => row.next > PRICE_MAX));

  constructor() {
    effect(() => {
      const id = this.branchId();
      untracked(() => this.service.pricedIn(id).subscribe((rows) => {
        const only = this.serviceIds();
        this.rows.set(only.length ? rows.filter((row) => only.includes(row.id)) : rows);
      }));
    });
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.change.invalid || this.overLimit() || !this.count() || this.busy()) return;
    this.service
      .adjustPrices({ branchId: this.branchId(), percentage: Number(this.change.value), serviceIds: this.serviceIds().length ? this.rows().map((row) => row.id) : [] })
      .subscribe((result) => result && this.done.emit());
  }
}
