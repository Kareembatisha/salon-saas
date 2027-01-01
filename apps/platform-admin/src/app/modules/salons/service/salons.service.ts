import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { SalonCreate, SalonListItem, SalonStatus, SalonUpdate, SalonsQuery } from '../model/salon.model';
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

  create(salon: SalonCreate, failed: (error: HttpErrorResponse) => void) {
    return this.mutate(this.repository.create(salon), 'SALONS.CREATED', false, failed);
  }

  update(id: number, salon: SalonUpdate, failed: (error: HttpErrorResponse) => void) {
    return this.mutate(this.repository.update(id, salon), 'SALONS.UPDATED', false, failed);
  }

  setStatus(id: number, status: SalonStatus) {
    return this.mutate(this.repository.setStatus(id, status), status === SalonStatus.Active ? 'SALONS.REACTIVATED' : 'SALONS.SUSPENDED');
  }
}
