import { ChangeDetectionStrategy, Component, inject, input, linkedSignal, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { translations } from '@shared/core/i18n/translations';
import { ROLE_NAME_MAX_LENGTH } from '../../model/role.model';
import { RolesService } from '../../service/roles.service';

/** Names a new role, or renames one. */
@Component({
  selector: 'app-role-name-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, FormActions, TextField],
  templateUrl: './role-name-form.html',
})
export class RoleNameForm {
  private readonly service = inject(RolesService);
  private readonly t = translations();

  readonly role = input<{ id: number; name: string } | null>(null);
  readonly done = output<void>();

  protected readonly busy = this.service.busy;
  protected readonly submitted = signal(false);
  protected readonly name = linkedSignal(
    () => new FormControl(this.role()?.name ?? '', { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(ROLE_NAME_MAX_LENGTH)] }),
  );

  protected error(): string {
    const key = errorKey(this.name(), this.submitted());
    return key ? this.t(key) : '';
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.name().invalid || this.busy()) return;
    const name = this.name().value.trim();
    const role = this.role();
    (role ? this.service.rename(role.id, name) : this.service.create(name)).subscribe((result) => result && this.done.emit());
  }
}
