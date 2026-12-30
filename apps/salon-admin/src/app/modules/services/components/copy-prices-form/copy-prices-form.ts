import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, output, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { SelectField } from '@shared/components/select-field/select-field';
import { branchOptions } from '../../../../shared/branch/branch-options';
import { ServicesService } from '../../service/services.service';

/** Reuse one branch's prices in another. */
@Component({
  selector: 'app-copy-prices-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, FormActions, SelectField],
  templateUrl: './copy-prices-form.html',
})
export class CopyPricesForm {
  private readonly service = inject(ServicesService);

  readonly initialBranchId = input.required<number>();
  readonly done = output<void>();

  protected readonly busy = this.service.busy;
  protected readonly branches = branchOptions();
  protected readonly target = linkedSignal(() => this.initialBranchId());
  protected readonly source = linkedSignal(() => Number(this.branches().find((b) => b.value !== this.initialBranchId())?.value ?? 0));
  protected readonly count = signal(0);
  protected readonly same = computed(() => this.source() === this.target());
  protected readonly targetName = computed(() => this.branches().find((b) => b.value === this.target())?.label ?? '');

  constructor() {
    effect(() => {
      const id = this.source();
      untracked(() => {
        this.count.set(0);
        if (id) this.service.pricedIn(id).subscribe((rows) => this.count.set(rows.length));
      });
    });
  }

  protected submit(): void {
    if (this.same() || !this.count() || this.busy()) return;
    this.service
      .copyPrices({ sourceBranchId: this.source(), targetBranchId: this.target() })
      .subscribe((result) => result && this.done.emit());
  }
}
