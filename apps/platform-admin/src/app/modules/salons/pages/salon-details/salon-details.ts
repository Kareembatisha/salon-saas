import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { Breadcrumb } from '@shared/components/breadcrumb/breadcrumb';
import { PageFailure, PageState } from '@shared/components/page-state/page-state';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { SessionStore } from '@shared/core/session/session.store';
import { asUtc } from '@shared/utils/date';
import { SalonDetails, SalonStatus } from '../../model/salon.model';
import { SalonActions } from '../../service/salon-actions.service';
import { SalonsService } from '../../service/salons.service';
import { SALON_TONES, SETUP_STEPS, publicLink } from '../../utils/salon';

@Component({
  selector: 'app-salon-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, Breadcrumb, PageState, Skeleton, StatusBadge],
  templateUrl: './salon-details.html',
  styleUrl: './salon-details.scss',
})
export class SalonDetailsPage implements OnInit {
  protected readonly salons = inject(SalonsService);
  private readonly actions = inject(SalonActions);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  private readonly t = translations();
  private readonly when = dateLabels();

  readonly id = input.required<string>();

  protected readonly name = localizedName();
  protected readonly tones = SALON_TONES;
  protected readonly Status = SalonStatus;
  protected readonly link = publicLink;
  protected readonly added = (value: string) => this.when.date(asUtc(value));

  protected readonly salon = signal<SalonDetails | null>(null);
  protected readonly failed = signal<PageFailure | null>(null);
  protected readonly canEdit = computed(() => {
    this.session.session();
    return this.session.can('Salon.Edit');
  });

  protected readonly crumbs = computed(() => {
    const salon = this.salon();
    return [{ label: this.t('SALONS.TITLE'), link: '/salons' }, { label: salon ? this.name(salon) : '…' }];
  });
  protected readonly steps = computed(() => {
    const setup = this.salon()?.setup;
    return setup ? SETUP_STEPS.map((key) => ({ key, done: setup[key] })) : [];
  });
  protected readonly done = computed(() => this.steps().filter((step) => step.done).length);

  constructor() {
    const title = inject(Title);
    effect(() => {
      const salon = this.salon();
      if (salon) title.setTitle(this.name(salon));
    });
  }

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
  }

  protected edit(): void {
    void this.router.navigate(['/salons', this.id(), 'edit']);
  }

  protected async toggle(salon: SalonDetails): Promise<void> {
    if (await this.actions.toggle(salon)) this.load();
  }
}
