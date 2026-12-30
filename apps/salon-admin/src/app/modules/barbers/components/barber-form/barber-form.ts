import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { LoadError } from '@shared/components/load-error/load-error';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { ImageUpload } from '@shared/components/image-upload/image-upload';
import { PhoneField } from '@shared/components/phone-field/phone-field';
import { SelectField } from '@shared/components/select-field/select-field';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { branchOptions } from '../../../../shared/branch/branch-options';
import { translations } from '@shared/core/i18n/translations';
import { BranchesService } from '../../../branches/service/branches.service';
import { BarberDetails, IMAGE_MAX_MB, NAME_MAX_LENGTH } from '../../model/barber.model';
import { BarbersService } from '../../service/barbers.service';
import { halfFilled, toWeek } from '../../utils/barber-week';
import { WeekEditor } from '../week-editor/week-editor';

@Component({
  selector: 'app-barber-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, FormActions, ImageUpload, PhoneField, SelectField, TextField, WeekEditor, LoadError, Skeleton],
  templateUrl: './barber-form.html',
})
export class BarberForm {
  private readonly service = inject(BarbersService);
  private readonly branchesService = inject(BranchesService);
  private readonly t = translations();

  /** `null` for a new barber. */
  readonly barberId = input<number | null>(null);
  /** Preselected for a new barber. */
  readonly branchId = input<number | null>(null);
  readonly done = output<void>();

  protected readonly busy = this.service.busy;
  protected readonly maxMb = IMAGE_MAX_MB;
  protected readonly branches = branchOptions();
  protected readonly submitted = signal(false);
  protected readonly details = signal<BarberDetails | null>(null);
  protected readonly removeImage = signal(false);
  protected readonly week = signal(toWeek());
  protected readonly failed = signal(false);
  protected readonly currentImage = computed(() => (this.removeImage() ? '' : (this.details()?.imageUrl ?? '')));

  protected readonly form = new FormGroup({
    image: new FormControl<File | null>(null),
    branchId: new FormControl<number | null>(null, Validators.required),
    fullName: new FormControl('', { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)] }),
    phone: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });

  /** Shown beside the days that follow them; without them the days still save. */
  protected readonly branchHours = toSignal(
    this.form.controls.branchId.valueChanges.pipe(
      distinctUntilChanged(),
      switchMap((id) =>
        id
          ? this.branchesService.byId(id).pipe(
              map(({ data }) => data?.workingHours ?? []),
              catchError(() => of([])),
            )
          : of([]),
      ),
    ),
    { initialValue: [] },
  );

  constructor() {
    effect(() => {
      const id = this.barberId();
      untracked(() => {
        if (id === null) this.form.controls.branchId.setValue(this.branchId());
        else this.load();
      });
    });
  }

  protected load(): void {
    this.failed.set(false);
    this.service.byId(this.barberId()!).subscribe({
      next: ({ data }) => {
        if (!data) return;
        this.details.set(data);
        this.week.set(toWeek(data.workingHours));
        this.form.patchValue(data);
      },
      error: () => this.failed.set(true),
    });
  }

  protected error(name: 'branchId' | 'fullName' | 'phone'): string {
    const key = errorKey(this.form.controls[name], this.submitted());
    return key ? this.t(key) : '';
  }

  protected halfFilled(): boolean {
    return halfFilled(this.week());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.halfFilled() || this.busy()) return;
    const { image, branchId, fullName, phone } = this.form.getRawValue();
    const id = this.barberId();
    const payload = { image, branchId: branchId!, fullName: fullName.trim(), phone, ...(id !== null && { removeImage: this.removeImage() }) };
    this.service.save(id, payload, this.week()).subscribe((result) => result && this.done.emit());
  }
}
