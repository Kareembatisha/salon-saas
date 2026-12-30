import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { followBranch } from '../../../../shared/branch/follow-branch';
import { localizedName } from '@shared/core/i18n/localized-name';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { translations } from '@shared/core/i18n/translations';
import { CouponListItem, CouponStatus } from '../../model/coupon.model';
import { CouponsService } from '../../service/coupons.service';
import { RowAction } from '@shared/components/row-action/row-action';

const emptyTab = (name: string) => ({ heading: `COUPONS.EMPTY_${name}`, text: `COUPONS.EMPTY_${name}_HINT` });

/** `count` is the number's name in the list's `additionalData`; `empty` is said when the tab has nothing. */
const TABS = [
  { key: 'COMMON.ALL', count: 'all', statuses: undefined, empty: { heading: 'COUPONS.EMPTY', text: 'COUPONS.EMPTY_HINT' } },
  { key: 'OFFERS.STATUS_0', count: 'active', statuses: [CouponStatus.Active], empty: emptyTab('ACTIVE') },
  { key: 'OFFERS.STATUS_1', count: 'scheduled', statuses: [CouponStatus.Scheduled], empty: emptyTab('SCHEDULED') },
  { key: 'OFFERS.STATUS_4', count: 'stopped', statuses: [CouponStatus.Stopped], empty: emptyTab('STOPPED') },
  { key: 'OFFERS.STATUS_2', count: 'ended', statuses: [CouponStatus.Ended, CouponStatus.LimitReached], empty: emptyTab('ENDED') },
];

@Component({
  selector: 'app-coupons-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RowAction, RouterLink, TranslatePipe, ButtonModule, DataTable, TableCell, ListToolbar, PageHeader, StatusBadge, HasPermission],
  templateUrl: './coupons-list.html',
})
export class CouponsList {
  protected readonly canRemove = inject(AuthGateway).hasAnyPermission([PERMISSIONS.Coupon.Delete]);
  protected readonly service = inject(CouponsService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.Coupon;
  protected readonly name = localizedName();
  protected readonly dates = dateLabels();
  protected readonly tabs = TABS;
  protected readonly tones = ['success', 'warning', 'neutral', 'neutral', 'danger'] as const;
  protected readonly columns = computed<Column[]>(() => [
    { key: 'coupon', label: this.t('COUPONS.COUPON'), role: 'title', icon: 'pi pi-ticket' },
    { key: 'discount', label: this.t('COUPONS.DISCOUNT') },
    { key: 'validity', label: this.t('COUPONS.VALIDITY') },
    { key: 'usage', label: this.t('COUPONS.USAGE') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);

  constructor() {
    followBranch((branchId) => this.service.setFilters({ branchId }));
  }

  protected emptyTab() {
    return (TABS.find((tab) => tab.statuses === this.service.query().statuses) ?? TABS[0]).empty;
  }

  protected open(row: { id: number }): void {
    void this.router.navigate(['/coupons', row.id]);
  }

  protected edit(id: number): void {
    void this.router.navigate(['/coupons', id, 'edit']);
  }

  protected async toggle(coupon: CouponListItem): Promise<void> {
    if (!coupon.stoppedAt && !(await this.feedback.confirm(this.t('COUPONS.STOP_TITLE'), this.t('COUPONS.STOP_BODY', { code: coupon.code }), 'COUPONS.STOP'))) return;
    this.service.toggleStatus(coupon).subscribe();
  }

  protected async remove(coupon: CouponListItem): Promise<void> {
    if (await this.feedback.confirmDelete(coupon.code)) this.service.delete(coupon.id).subscribe();
  }

  protected async removeMany(ids: number[]): Promise<void> {
    const what = this.t('COMMON.SELECTED_ITEMS', { count: ids.length });
    if (await this.feedback.confirmDelete(what)) this.service.deleteMany(ids).subscribe();
  }

  protected readonly canSelect = (row: CouponListItem) => !row.usedCount;
}
