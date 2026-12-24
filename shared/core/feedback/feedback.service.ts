import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';

/** The one way to tell the user something happened, or to ask before destroying data. */
@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly messages = inject(MessageService);
  private readonly confirmations = inject(ConfirmationService);
  private readonly translate = inject(TranslateService);

  /** Text arrives already translated. */
  success(text: string): void {
    this.messages.add({ severity: 'success', summary: text, life: 3000 });
  }

  error(text: string): void {
    this.messages.add({ severity: 'error', summary: text, life: 6000 });
  }

  /** Resolves true only when the user confirms. Closing the dialog counts as no. */
  confirmDelete(name: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.confirmations.confirm({
        header: this.translate.instant('COMMON.CONFIRM_DELETE_TITLE'),
        message: this.translate.instant('COMMON.CONFIRM_DELETE_BODY', { name }),
        icon: 'pi pi-trash',
        acceptLabel: this.translate.instant('COMMON.DELETE'),
        rejectLabel: this.translate.instant('COMMON.CANCEL'),
        acceptButtonProps: { severity: 'danger' },
        rejectButtonProps: { severity: 'secondary', outlined: true },
        defaultFocus: 'reject',
        accept: () => resolve(true),
        reject: () => resolve(false),
      });
    });
  }
}
