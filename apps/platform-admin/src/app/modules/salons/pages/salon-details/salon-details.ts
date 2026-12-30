import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { Breadcrumb } from '@shared/components/breadcrumb/breadcrumb';
import { PageFailure, PageState } from '@shared/components/page-state/page-state';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { Invoice } from '../../../invoices/model/invoice.model';
import { InvoicesService } from '../../../invoices/service/invoices.service';
import { FreeMonthsForm } from '../../components/free-months-form/free-months-form';
import { RejectForm } from '../../components/reject-form/reject-form';
import { SalonDetails, SalonStatus } from '../../model/salon.model';
import { SalonActions } from '../../service/salon-actions.service';
import { SalonsService } from '../../service/salons.service';
import { can, salonStatusKey, salonTone, setupSteps } from '../../utils/salon-status';

@Component({
  selector: 'app-salon-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, RouterLink, TranslatePipe, ButtonModule, Breadcrumb, PageState, SidePanel, Skeleton, StatusBadge, FreeMonthsForm, RejectForm],
  templateUrl: './salon-details.html',
  styleUrl: './salon-details.scss',
})
export class SalonDetailsPage {
  protected readonly salons = inject(SalonsService);
  private readonly actions = inject(SalonActions);
  private readonly invoicesService = inject(InvoicesService);
  private readonly t = translations();

  readonly id = input.required<string>();

  protected readonly name = localizedName();
  protected readonly when = dateLabels();
  protected readonly tone = salonTone;
  protected readonly statusKey = salonStatusKey;
  protected readonly can = can;
  protected readonly Status = SalonStatus;

  protected readonly salon = signal<SalonDetails | null>(null);
  protected readonly invoices = signal<Invoice[]>([]);
  protected readonly failed = signal<PageFailure | null>(null);
  protected readonly panel = signal<'reject' | 'months' | null>(null);

  protected readonly crumbs = computed(() => {
    const salon = this.salon();
    return [{ label: this.t('SALONS.TITLE'), link: '/salons' }, { label: salon ? this.name(salon) : '…' }];
  });
  protected readonly steps = computed(() => {
    const setup = this.salon()?.setup;
    return setup ? setupSteps.map((key) => ({ key, done: setup[key] })) : [];
  });
  protected readonly done = computed(() => this.steps().filter((step) => step.done).length);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = Number(this.id());
    this.failed.set(null);
    if (!Number.isInteger(id) || id < 1) return this.failed.set('missing');
    this.salons.byId(id).subscribe({
      next: ({ data }) => (data ? this.salon.set(data) : this.failed.set('missing')),
      error: (error: HttpErrorResponse) => this.failed.set(error.status === 404 ? 'missing' : 'error'),
    });
    // The page stands without them; the interceptor says when they fail.
    this.invoicesService.latestOf(id).subscribe({ next: ({ data }) => this.invoices.set(data ?? []), error: () => {} });
  }

  protected async run(action: 'approve' | 'suspend' | 'reactivate'): Promise<void> {
    const salon = this.salon();
    if (salon && (await this.actions[action](salon))) this.load();
  }

  protected closed(changed: boolean): void {
    this.panel.set(null);
    if (changed) this.load();
  }
}
