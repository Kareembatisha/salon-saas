import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

/** Where toasts and confirm dialogs appear. Placed once, in the app shell. */
@Component({
  selector: 'sp-feedback-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ToastModule, ConfirmDialogModule],
  template: `
    <p-toast position="bottom-center" />
    <p-confirmdialog [style]="{ width: 'min(400px, 92vw)' }" />
  `,
})
export class FeedbackHost {}
