import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TextareaField } from '@shared/components/textarea-field/textarea-field';
import { REJECT_REASON_MAX_LENGTH, SalonListItem } from '../../model/salon.model';
import { SalonsService } from '../../service/salons.service';

/** Why a sign-up is refused; the owner reads it. Recreated each time the panel opens. */
@Component({
  selector: 'app-reject-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, ButtonModule, TextareaField],
  template: `
    <div class="sp-form">
      <sp-textarea-field [label]="'SALONS.REJECT_REASON' | translate" [maxLength]="max" [ngModel]="reason()" (ngModelChange)="reason.set($event)" />
      <div class="sp-header-actions">
        <p-button severity="danger" [label]="'SALONS.REJECT' | translate" [disabled]="!reason().trim()" [loading]="salons.busy()" (onClick)="submit()" />
        <p-button severity="secondary" [outlined]="true" [label]="'SALONS.BACK' | translate" (onClick)="done.emit(false)" />
      </div>
    </div>
  `,
})
export class RejectForm {
  protected readonly salons = inject(SalonsService);
  readonly salon = input.required<SalonListItem>();
  /** True when the request was refused. */
  readonly done = output<boolean>();

  protected readonly max = REJECT_REASON_MAX_LENGTH;
  protected readonly reason = signal('');

  protected submit(): void {
    const reason = this.reason().trim();
    if (!reason || this.salons.busy()) return;
    this.salons.reject(this.salon().id, reason).subscribe((result) => result && this.done.emit(true));
  }
}
