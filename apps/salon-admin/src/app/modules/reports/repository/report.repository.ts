import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { BarberReportRow, ReportData, ReportExportQuery, ReportQuery } from '../model/report.model';

export interface ReportRepository {
  get(query: ReportQuery): Observable<ApiResponse<ReportData>>;
  barbers(query: ReportQuery): Observable<ApiResponse<BarberReportRow[]>>;
  export(query: ReportExportQuery): Observable<Blob>;
}

export const REPORT_REPOSITORY = new InjectionToken<ReportRepository>('REPORT_REPOSITORY');
