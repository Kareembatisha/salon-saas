import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal, untracked } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { LoadError } from '@shared/components/load-error/load-error';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { InvoiceDetails } from '../../model/invoice.model';
import { InvoicesService } from '../../service/invoices.service';
import { invoiceTone } from '../../utils/invoice-look';

/** One invoice, read when the panel opens. */
@Component({
  selector: 'app-invoice-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, RouterLink, TranslatePipe, ButtonModule, StatusBadge, LoadError, Skeleton],
  templateUrl: './invoice-panel.html',
  styleUrl: './invoice-panel.scss',
})
export class InvoicePanel {
  private readonly service = inject(InvoicesService);
  readonly id = input.required<number>();
  readonly closed = output<void>();

  protected readonly name = localizedName();
  protected readonly when = dateLabels();
  protected readonly tone = invoiceTone;
  protected readonly invoice = signal<InvoiceDetails | null>(null);
  protected readonly failed = signal(false);

  constructor() {
    effect(() => {
      this.id();
      untracked(() => this.load());
    });
  }

  protected load(): void {
    this.invoice.set(null);
    this.failed.set(false);
    this.service.byId(this.id()).subscribe({
      next: ({ data }) => this.invoice.set(data),
      error: () => this.failed.set(true),
    });
  }
}
