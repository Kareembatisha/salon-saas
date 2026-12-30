import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { BarberReportRow, ReportData, ReportExportQuery, ReportQuery } from '../model/report.model';
import { ReportRepository } from './report.repository';

@Injectable({ providedIn: 'root' })
export class ReportApiRepository implements ReportRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/reports`;

  get(query: ReportQuery) {
    return this.http.get<ApiResponse<ReportData>>(this.url, { params: toParams(query) });
  }

  barbers(query: ReportQuery) {
    return this.http.get<ApiResponse<BarberReportRow[]>>(`${this.url}/barbers`, { params: toParams(query) });
  }

  export(query: ReportExportQuery) {
    return this.http.get(`${this.url}/export`, { params: toParams(query), responseType: 'blob' });
  }
}
