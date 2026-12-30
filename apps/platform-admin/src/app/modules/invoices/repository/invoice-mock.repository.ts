import { Injectable, inject } from '@angular/core';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { PlatformDb } from '../../../mock/platform-db';
import { Invoice, InvoiceDetails, InvoiceStatus, InvoicesQuery } from '../model/invoice.model';
import { InvoiceRepository } from './invoice.repository';

/** Behaves like the platform's invoice endpoints. */
@Injectable({ providedIn: 'root' })
export class InvoiceMockRepository implements InvoiceRepository {
  private readonly db = inject(PlatformDb);
  private readonly fail = mockFailure();

  list(query: InvoicesQuery) {
    // The counts follow the other filters, not the open tab.
    const found = this.db.data.invoices.filter((invoice) => {
      const day = invoice.createdAt.slice(0, 10);
      return (
        matches(query.search, String(invoice.number), invoice.salonNameAr, invoice.salonNameEn) &&
        (query.salonId === undefined || invoice.salonId === query.salonId) &&
        (!query.from || day >= query.from) &&
        (!query.to || day <= query.to)
      );
    });
    const count = (status: InvoiceStatus) => found.filter((invoice) => invoice.status === status).length;
    const rows = found.filter((invoice) => query.status === undefined || invoice.status === query.status);
    return replyPage<Invoice>(rows, query, {
      paidCount: count(InvoiceStatus.Paid),
      pendingCount: count(InvoiceStatus.Pending),
      failedCount: count(InvoiceStatus.Failed),
    });
  }

  byId(id: number) {
    const invoice = this.db.data.invoices.find((item) => item.id === id);
    return invoice ? reply<InvoiceDetails>({ ...invoice }) : this.fail(404, 'Not found.');
  }
}
