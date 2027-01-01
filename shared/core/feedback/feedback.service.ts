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

  warning(text: string, detail?: string): void {
    this.messages.add({ severity: 'warn', summary: text, detail, life: 6000 });
  }

  /** Asks before an action that cannot be taken back but destroys nothing. */
  confirm(header: string, message: string, acceptKey = 'COMMON.CONFIRM', rejectKey = 'COMMON.CANCEL', danger = false): Promise<boolean> {
    return new Promise((resolve) => {
      this.confirmations.confirm({
        header,
        message,
        // The dialog keeps what the last one set: a delete would lend this one its bin and red button.
        icon: '',
        acceptButtonProps: danger ? { severity: 'danger' } : {},
        acceptLabel: this.translate.instant(acceptKey),
        rejectLabel: this.translate.instant(rejectKey),
        rejectVisible: true,
        rejectButtonProps: { severity: 'secondary', outlined: true },
        defaultFocus: 'reject',
        accept: () => resolve(true),
        reject: () => resolve(false),
      });
    });
  }

  /** Something the user has to read before going on; there is nothing to decide. */
  notice(header: string, message: string, okKey: string): Promise<void> {
    return new Promise((resolve) => {
      this.confirmations.confirm({
        header,
        message,
        icon: '',
        acceptButtonProps: {},
        acceptLabel: this.translate.instant(okKey),
        rejectVisible: false,
        defaultFocus: 'accept',
        accept: () => resolve(),
        reject: () => resolve(),
      });
    });
  }

  /** True when there is nothing to lose, or the user says to lose it. */
  confirmLeave(unsaved: boolean): boolean | Promise<boolean> {
    if (!unsaved) return true;
    const t = (key: string) => this.translate.instant(key);
    return this.confirm(t('COMMON.LEAVE_TITLE'), t('COMMON.LEAVE_BODY'), 'COMMON.LEAVE', 'COMMON.STAY');
  }

  /**
   * Resolves true only when the user confirms. Closing the dialog counts as no.
   * `note` is an already translated line about what else the delete touches;
   * `body` replaces the usual sentence where deleting means more than that, and
   * `header` the usual title.
   */
  confirmDelete(name: string, note = '', body = '', header = ''): Promise<boolean> {
    return new Promise((resolve) => {
      this.confirmations.confirm({
        header: header || this.translate.instant('COMMON.CONFIRM_DELETE_TITLE'),
        message: [body || this.translate.instant('COMMON.CONFIRM_DELETE_BODY', { name }), note].filter(Boolean).join(' '),
        icon: 'pi pi-trash',
        acceptLabel: this.translate.instant('COMMON.DELETE'),
        rejectLabel: this.translate.instant('COMMON.CANCEL'),
        acceptButtonProps: { severity: 'danger' },
        rejectVisible: true,
        rejectButtonProps: { severity: 'secondary', outlined: true },
        defaultFocus: 'reject',
        accept: () => resolve(true),
        reject: () => resolve(false),
      });
    });
  }
}
