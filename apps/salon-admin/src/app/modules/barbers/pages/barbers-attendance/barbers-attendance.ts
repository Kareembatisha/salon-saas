import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { PageHeader } from '@shared/components/page-header/page-header';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { currentBranch } from '../../../../shared/branch/current-branch';
import { translations } from '@shared/core/i18n/translations';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { BarberLeaves } from '../../components/barber-leaves/barber-leaves';
import { BarbersTabs } from '../../components/barbers-tabs/barbers-tabs';
import { BarberDayStatus, BarberScheduleRow } from '../../model/barber.model';
import { BarbersService } from '../../service/barbers.service';

type Tab = 'all' | 'present' | 'leave' | 'off';

const STATUS_OF: Record<Exclude<Tab, 'all'>, BarberDayStatus> = {
  present: BarberDayStatus.Working,
  leave: BarberDayStatus.OnLeave,
  off: BarberDayStatus.DayOff,
};

@Component({
  selector: 'app-barbers-attendance',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, DataTable, TableCell, PageHeader, DialogModule, StatusBadge, HasPermission, BarbersTabs, SidePanel, BarberLeaves],
  templateUrl: './barbers-attendance.html',
})
export class BarbersAttendance {
  private readonly service = inject(BarbersService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.Barber;
  protected readonly Status = BarberDayStatus;
  protected readonly branch = currentBranch();
  protected readonly tabs: Tab[] = ['all', 'present', 'leave', 'off'];
  protected readonly tab = signal<Tab>('all');
  protected readonly rows = signal<BarberScheduleRow[]>([]);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly saving = signal(false);

  protected readonly leaveFor = signal<BarberScheduleRow | null>(null);
  /** Waiting for «absent» to be confirmed: they still have bookings. */
  protected readonly absentFor = signal<BarberScheduleRow | null>(null);
  protected readonly canSchedule = inject(AuthGateway).hasAnyPermission([PERMISSIONS.Barber.Schedule]);

  protected readonly counts = computed(() => {
    const rows = this.rows();
    const count = (status: BarberDayStatus) => rows.filter((row) => row.status === status).length;
    return { all: rows.length, present: count(STATUS_OF.present), leave: count(STATUS_OF.leave), off: count(STATUS_OF.off) };
  });
  protected readonly shown = computed(() => {
    const tab = this.tab();
    return this.rows()
      .filter((row) => tab === 'all' || row.status === STATUS_OF[tab])
      .map((row) => ({ ...row, id: row.barberId }));
  });
  protected readonly columns = computed<Column[]>(() => [
    { key: 'fullName', label: this.t('BARBERS.BARBER'), role: 'title', icon: 'pi pi-id-card' },
    { key: 'upcoming', label: this.t('BARBERS.UPCOMING') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);

  constructor() {
    effect(() => {
      this.branch.id();
      untracked(() => {
        // Another branch's barbers would pass for this one's while it loads.
        this.rows.set([]);
        this.load();
      });
    });
  }

  protected load(): void {
    const branchId = this.branch.id();
    if (!branchId) return;
    this.loading.set(true);
    this.failed.set(false);
    this.service.today(branchId).subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  protected markAbsent(row: BarberScheduleRow): void {
    if (row.upcomingBookingsCount) this.absentFor.set(row);
    else this.absent(row);
  }

  protected absent({ barberId }: BarberScheduleRow): void {
    this.absentFor.set(null);
    this.run(() =>
      this.service.markAbsent(barberId).subscribe({ next: () => this.saved('BARBERS.MARKED_ABSENT'), error: () => this.saving.set(false) }),
    );
  }

  protected showBookings(): void {
    this.absentFor.set(null);
    void this.router.navigateByUrl('/bookings');
  }

  protected markPresent({ barberId }: BarberScheduleRow): void {
    this.run(() =>
      this.service.markPresent(barberId).subscribe({
        next: (removed) => {
          if (removed) return this.saved('BARBERS.MARKED_PRESENT');
          this.saving.set(false);
          this.feedback.warning(this.t('BARBERS.LONG_LEAVE'));
        },
        error: () => this.saving.set(false),
      }),
    );
  }

  private run(action: () => void): void {
    if (this.saving()) return;
    this.saving.set(true);
    action();
  }

  private saved(key: string): void {
    this.saving.set(false);
    this.feedback.success(this.t(key));
    this.load();
  }
}
