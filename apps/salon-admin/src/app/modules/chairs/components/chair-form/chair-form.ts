import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { SelectField } from '@shared/components/select-field/select-field';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { branchOptions } from '../../../../shared/branch/branch-options';
import { CHAIR_NAME_MAX_LENGTH, Chair } from '../../model/chair.model';
import { ChairsService } from '../../service/chairs.service';

/** New chair, or renaming one (its branch is fixed). Recreated each time the panel opens. */
@Component({
  selector: 'app-chair-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, FormActions, SelectField, TextField],
  templateUrl: './chair-form.html',
})
export class ChairForm {
  private readonly service = inject(ChairsService);
  private readonly branchStore = inject(BranchStore);

  readonly chair = input<Chair | null>(null);
  readonly done = output<void>();

  protected readonly busy = this.service.busy;
  protected readonly branches = branchOptions();
  protected readonly submitted = signal(false);
  protected readonly form = linkedSignal(() => {
    const chair = this.chair();
    return new FormGroup({
      branchId: new FormControl<number | null>(
        { value: chair?.branchId ?? this.branchStore.selectedId(), disabled: !!chair },
        Validators.required,
      ),
      name: new FormControl(chair?.name ?? '', {
        nonNullable: true,
        validators: [Validators.required, notBlank, Validators.maxLength(CHAIR_NAME_MAX_LENGTH)],
      }),
    });
  });
  protected readonly editing = computed(() => !!this.chair());

  protected error(name: 'branchId' | 'name'): string {
    return errorKey(this.form().controls[name], this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form().invalid || this.busy()) return;
    const { branchId, name } = this.form().getRawValue();
    const chair = this.chair();
    const request = chair ? this.service.rename(chair.id, name.trim()) : this.service.create({ branchId: branchId!, name: name.trim() });
    request.subscribe((result) => result && this.done.emit());
  }
}
