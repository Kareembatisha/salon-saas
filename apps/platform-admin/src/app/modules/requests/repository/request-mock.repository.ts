import { Injectable, inject } from '@angular/core';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { PlatformDb } from '../../../mock/platform-db';
import { RequestStatus, RequestsQuery } from '../model/request.model';
import { REQUEST_COUNTS, REQUEST_STATUSES } from '../utils/request-status';
import { RequestRepository } from './request.repository';

/** Behaves like the platform's join request endpoints. */
@Injectable({ providedIn: 'root' })
export class RequestMockRepository implements RequestRepository {
  private readonly db = inject(PlatformDb);
  private readonly fail = mockFailure();

  list(query: RequestsQuery) {
    // The counts follow the search, not the open tab.
    const found = this.db.data.requests
      .filter((row) => matches(query.search, row.salonName, row.contactName, row.phone, row.area))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rows = found.filter((row) => query.status === undefined || row.status === query.status);
    const counts = Object.fromEntries(
      REQUEST_STATUSES.map((status) => [REQUEST_COUNTS[status], found.filter((row) => row.status === status).length]),
    );
    return replyPage(rows.map((row) => ({ ...row })), query, counts);
  }

  setStatus(id: number, status: RequestStatus) {
    const row = this.db.data.requests.find((item) => item.id === id);
    if (!row) return this.fail(404, 'Not found.');
    row.status = status;
    return reply(null);
  }

  remove(ids: number[]) {
    const known = new Set(this.db.data.requests.map((row) => row.id));
    if (!ids.length || ids.some((id) => !known.has(id))) return this.fail(404, 'Not found.');
    this.db.data.requests = this.db.data.requests.filter((row) => !ids.includes(row.id));
    return reply(null);
  }
}
