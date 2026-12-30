import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { Invoice, InvoicesQuery } from '../model/invoice.model';
import { INVOICE_REPOSITORY } from '../repository/invoice.repository';

@Injectable({ providedIn: 'root' })
export class InvoicesService extends ListService<Invoice, InvoicesQuery> {
  private readonly repository = inject(INVOICE_REPOSITORY);

  protected fetch(query: InvoicesQuery) {
    return this.repository.list(query);
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  /** A salon's latest, for its page; the open list is left as it is. */
  latestOf(salonId: number) {
    return this.repository.list({ salonId, pageNumber: 1, pageSize: 3 });
  }
}
