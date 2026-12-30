import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { catchError, firstValueFrom, forkJoin, of } from 'rxjs';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { FilterSelect } from '@shared/components/filter-select/filter-select';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { Money } from '@shared/components/money/money';
import { PageHeader } from '@shared/components/page-header/page-header';
import { RowAction } from '@shared/components/row-action/row-action';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { StatusSwitch } from '@shared/components/status-switch/status-switch';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { LanguageService } from '@shared/core/i18n/language.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { currentBranch } from '../../../../shared/branch/current-branch';
import { localizedName } from '@shared/core/i18n/localized-name';
import { statusOptions } from '../../../../shared/i18n/status-options';
import { translations } from '@shared/core/i18n/translations';
import { OffersService } from '../../../offers/service/offers.service';
import { PackagesService } from '../../../packages/service/packages.service';
import { AdjustPricesForm } from '../../components/adjust-prices-form/adjust-prices-form';
import { CopyPricesForm } from '../../components/copy-prices-form/copy-prices-form';
import { ServiceListItem } from '../../model/service.model';
import { ServicesService } from '../../service/services.service';

@Component({
  selector: 'app-services-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StatusBadge, StatusSwitch, Money, RowAction, RouterLink, TranslatePipe, ButtonModule, DataTable, TableCell, FilterSelect, ListToolbar,
    PageHeader, SidePanel, StatCard, HasPermission, AdjustPricesForm, CopyPricesForm,
  ],
  templateUrl: './services-list.html',
})
export class ServicesList {
  private readonly auth = inject(AuthGateway);
  protected readonly canEdit = this.auth.hasAnyPermission([PERMISSIONS.Service.Edit]);
  protected readonly canRemove = this.auth.hasAnyPermission([PERMISSIONS.Service.Delete]);
  protected readonly service = inject(ServicesService);
  private readonly packages = inject(PackagesService);
  private readonly offers = inject(OffersService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.Service;
  protected readonly name = localizedName();
  private readonly language = inject(LanguageService);
  protected readonly statuses = statusOptions();
  /** Prices belong to one branch, so the header offers no "all branches" here. */
  protected readonly branch = currentBranch();
  protected readonly columns = computed<Column[]>(() => [
    { key: 'name', label: this.t('SERVICES.SERVICE'), role: 'title', icon: 'pi pi-list' },
    { key: 'duration', label: this.t('SERVICES.DURATION') },
    { key: 'price', label: this.t('SERVICES.PRICE') },
    { key: 'status', label: this.t('SERVICES.ACTIVE'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);
  protected readonly panel = signal<'adjust' | 'copy' | null>(null);

  constructor() {
    effect(() => {
      const branchId = this.branch.id() || undefined;
      untracked(() => this.service.setFilters({ branchId }));
    });
  }

  /** The services a price change is limited to; none means all of the branch's. */
  protected readonly picked = signal<number[]>([]);
  protected readonly isOff = (row: ServiceListItem) => !row.pricing.isActive;

  protected otherName(row: ServiceListItem): string {
    return this.language.language() === 'ar' ? row.nameEn : row.nameAr;
  }

  protected adjust(ids: number[]): void {
    this.picked.set(ids);
    this.panel.set('adjust');
  }

  protected statusValue(): string | undefined {
    const { isActive } = this.service.query();
    return isActive === undefined ? undefined : isActive ? 'active' : 'inactive';
  }

  protected filterStatus(value: unknown): void {
    this.service.setFilters({ isActive: value === undefined ? undefined : value === 'active' });
  }

  protected async toggle(row: ServiceListItem, control: StatusSwitch): Promise<void> {
    const isActive = !row.pricing.isActive;
    if (!isActive && !(await this.confirmStop([row.id]))) return control.reset();
    this.service.setStatus(row.id, this.branch.id(), isActive).subscribe((result) => result || control.reset());
  }

  protected edit(id: number): void {
    void this.router.navigate(['/services', id, 'edit']);
  }

  protected async remove(row: ServiceListItem): Promise<void> {
    if (await this.feedback.confirmDelete(this.name(row), await this.usage([row.id]))) this.service.delete(row.id).subscribe();
  }

  protected async removeMany(ids: number[]): Promise<void> {
    const what = this.t('COMMON.SELECTED_ITEMS', { count: ids.length });
    if (await this.feedback.confirmDelete(what, await this.usage(ids))) this.service.deleteMany(ids).subscribe();
  }

  protected async setMany(ids: number[], isActive: boolean): Promise<void> {
    if (!isActive && !(await this.confirmStop(ids))) return;
    this.service.setStatusMany(ids, this.branch.id(), isActive).subscribe();
  }

  /** Asks only when a package or an offer of the branch sells one of them. */
  private async confirmStop(ids: number[]): Promise<boolean> {
    const note = await this.usage(ids, this.branch.id());
    return !note || this.feedback.confirm(this.t('SERVICES.STOP_TITLE'), note, 'COMMON.DEACTIVATE');
  }

  /** A line naming the packages and offers that sell these services, or ''. */
  private async usage(ids: number[], branchId?: number): Promise<string> {
    // A lookup the user may not make, or that fails, adds nothing to the question.
    const packages = this.auth.hasAnyPermission([PERMISSIONS.Package.View]) ? this.packages.selling(ids, branchId) : of([]);
    const offers = this.auth.hasAnyPermission([PERMISSIONS.Offer.View]) ? this.offers.selling(ids, branchId) : of([]);
    const found = await firstValueFrom(forkJoin([packages.pipe(catchError(() => of([]))), offers.pipe(catchError(() => of([])))]));
    const names = [...new Set(found.flat().map((item) => this.name(item)))];
    return names.length ? this.t('SERVICES.USED_IN', { names: names.join('، ') }) : '';
  }
}
