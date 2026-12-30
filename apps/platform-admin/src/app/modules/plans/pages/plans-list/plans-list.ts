import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { RowAction } from '@shared/components/row-action/row-action';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { StatusSwitch } from '@shared/components/status-switch/status-switch';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { PlanForm } from '../../components/plan-form/plan-form';
import { Plan } from '../../model/plan.model';
import { PlansService } from '../../service/plans.service';
import { featureSummary } from '../../utils/plan-form';

@Component({
  selector: 'app-plans-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, TranslatePipe, ButtonModule, DataTable, TableCell, ListToolbar, PageHeader, RowAction, SidePanel, StatusSwitch, PlanForm],
  templateUrl: './plans-list.html',
})
export class PlansList {
  protected readonly service = inject(PlansService);
  private readonly feedback = inject(FeedbackService);
  private readonly t = translations();

  protected readonly name = localizedName();
  protected readonly columns = computed<Column[]>(() => [
    { key: 'name', label: this.t('PLANS.PLAN'), role: 'title', icon: 'pi pi-box' },
    { key: 'monthly', label: this.t('PLANS.PERIOD_0') },
    { key: 'yearly', label: this.t('PLANS.PERIOD_1') },
    { key: 'limits', label: this.t('PLANS.LIMITS') },
    { key: 'salons', label: this.t('PLANS.SALONS') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);
  /** `undefined` closed, `null` a new plan. */
  protected readonly editing = signal<Plan | null | undefined>(undefined);
  protected readonly isOff = (row: { isActive: boolean }) => !row.isActive;

  constructor() {
    this.service.setFilters({ search: undefined });
  }

  /** What the plan opens, under its name. */
  protected summary(plan: Plan): string {
    const summary = featureSummary(plan);
    if (summary === 'none') return this.t('PLANS.SUMMARY_NONE');
    if (summary === 'all') return this.t('PLANS.SUMMARY_ALL');
    return summary.map((feature) => this.t(`PLANS.SHORT_${feature}`)).join(this.t('PLANS.LIST_JOIN'));
  }

  protected limits(plan: Plan): { branches: string; barbers: string } | null {
    if (plan.maxBranches === null && plan.maxBarbers === null) return null;
    const of = (key: string, count: number | null) => this.t(`PLANS.${key}`, { count: count ?? this.t('PLANS.UNLIMITED') });
    return { branches: of('BRANCHES', plan.maxBranches), barbers: of('BARBERS', plan.maxBarbers) };
  }

  protected toggle(plan: Plan, control: StatusSwitch): void {
    this.service.toggleStatus(plan).subscribe((result) => result || control.reset());
  }

  protected async remove(plan: Plan): Promise<void> {
    const header = this.t('PLANS.DELETE_TITLE', { name: this.name(plan) });
    if (await this.feedback.confirmDelete(this.name(plan), '', this.t('PLANS.DELETE_BODY'), header)) this.service.delete(plan.id).subscribe();
  }
}
