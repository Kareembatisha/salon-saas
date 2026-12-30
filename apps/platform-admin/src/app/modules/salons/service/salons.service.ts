import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { SalonListItem, SalonsQuery } from '../model/salon.model';
import { SALON_REPOSITORY } from '../repository/salon.repository';

@Injectable({ providedIn: 'root' })
export class SalonsService extends ListService<SalonListItem, SalonsQuery> {
  private readonly repository = inject(SALON_REPOSITORY);

  protected fetch(query: SalonsQuery) {
    return this.repository.list(query);
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  approve(id: number) {
    return this.mutate(this.repository.approve(id), 'SALONS.APPROVED');
  }

  reject(id: number, reason: string) {
    return this.mutate(this.repository.reject(id, reason), 'SALONS.REJECTED');
  }

  suspend(id: number) {
    return this.mutate(this.repository.suspend(id), 'SALONS.SUSPENDED');
  }

  reactivate(id: number) {
    return this.mutate(this.repository.reactivate(id), 'SALONS.REACTIVATED');
  }

  grantFreeMonths(id: number, months: number) {
    return this.mutate(this.repository.grantFreeMonths(id, months), 'SALONS.MONTHS_GRANTED');
  }
}
