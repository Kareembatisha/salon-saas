import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { CustomerListItem, CustomersQuery } from '../model/customer.model';
import { CUSTOMER_REPOSITORY } from '../repository/customer.repository';

@Injectable({ providedIn: 'root' })
export class CustomersService extends ListService<CustomerListItem, CustomersQuery> {
  private readonly repository = inject(CUSTOMER_REPOSITORY);

  protected fetch(query: CustomersQuery) {
    return this.repository.list(query);
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

}
