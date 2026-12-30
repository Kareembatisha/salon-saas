import { forkJoin } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { AdjustPricesPayload, CopyPricesPayload, MAX_PAGE_SIZE, ServiceListItem, ServicePayload, ServicesQuery } from '../model/service.model';
import { SERVICE_REPOSITORY } from '../repository/service.repository';

@Injectable({ providedIn: 'root' })
export class ServicesService extends ListService<ServiceListItem, ServicesQuery> {
  private readonly repository = inject(SERVICE_REPOSITORY);

  protected fetch(query: ServicesQuery) {
    return this.repository.list(query);
  }

  /** Every priced service of a branch, for pickers and previews. */
  pricedIn(branchId: number) {
    return this.repository
      .list({ branchId, pageNumber: 1, pageSize: MAX_PAGE_SIZE })
      .pipe(map(({ data }) => (data ?? []).filter((service) => service.pricing.isPriced)));
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  create(payload: ServicePayload) {
    return this.mutate(this.repository.create(payload), 'SERVICES.CREATED');
  }

  update(id: number, payload: ServicePayload) {
    return this.mutate(this.repository.update(id, payload), 'SERVICES.UPDATED');
  }

  delete(id: number) {
    return this.deleteMany([id]);
  }

  deleteMany(ids: number[]) {
    return this.mutate(this.repository.delete(ids), 'SERVICES.DELETED', true);
  }

  setStatus(id: number, branchId: number, isActive: boolean) {
    return this.mutate(this.repository.setStatus(id, [branchId], isActive), isActive ? 'SERVICES.ACTIVATED' : 'SERVICES.DEACTIVATED');
  }

  copyPrices(payload: CopyPricesPayload) {
    return this.mutate(this.repository.copyPrices(payload), 'SERVICES.COPIED');
  }

  adjustPrices(payload: AdjustPricesPayload) {
    return this.mutate(this.repository.adjustPrices(payload), 'SERVICES.ADJUSTED');
  }

  setStatusMany(ids: number[], branchId: number, isActive: boolean) {
    return this.mutate(forkJoin(ids.map((id) => this.repository.setStatus(id, [branchId], isActive))).pipe(map(([first]) => first)), 'SERVICES.UPDATED');
  }
}
