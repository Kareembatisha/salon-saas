import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { Subscription, forkJoin } from 'rxjs';
import { BarberReportRow, ExportFormat, ReportData, ReportQuery } from '../model/report.model';
import { REPORT_REPOSITORY } from '../repository/report.repository';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly repository = inject(REPORT_REPOSITORY);
  private readonly document = inject(DOCUMENT);
  private request?: Subscription;

  private readonly _data = signal<ReportData | null>(null);
  private readonly _barbers = signal<BarberReportRow[]>([]);
  private readonly _loading = signal(false);
  private readonly _failed = signal(false);
  private readonly _exporting = signal<ExportFormat | null>(null);
  readonly data = this._data.asReadonly();
  readonly barbers = this._barbers.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly failed = this._failed.asReadonly();
  readonly exporting = this._exporting.asReadonly();

  load(query: ReportQuery): void {
    this.request?.unsubscribe();
    this._loading.set(true);
    this._failed.set(false);
    this.request = forkJoin([this.repository.get(query), this.repository.barbers(query)]).subscribe({
      next: ([report, barbers]) => {
        this._data.set(report.data);
        this._barbers.set(barbers.data ?? []);
        this._loading.set(false);
      },
      error: () => {
        this._data.set(null);
        this._failed.set(true);
        this._loading.set(false);
      },
    });
  }

  export(query: ReportQuery, format: ExportFormat): void {
    if (this._exporting() !== null) return;
    this._exporting.set(format);
    this.repository.export({ ...query, format }).subscribe({
      next: (blob) => {
        this.download(blob, `report.${format === ExportFormat.Excel ? 'xlsx' : 'pdf'}`);
        this._exporting.set(null);
      },
      error: () => this._exporting.set(null),
    });
  }

  private download(blob: Blob, filename: string): void {
    const link = this.document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}
