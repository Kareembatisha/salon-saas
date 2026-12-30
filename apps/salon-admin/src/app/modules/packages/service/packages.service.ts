import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { map } from 'rxjs';
import { MAX_PAGE_SIZE } from '../../services/model/service.model';
import { CreatePackagePayload, PackageListItem, PackagePayload, PackagesQuery } from '../model/package.model';
import { PACKAGE_REPOSITORY } from '../repository/package.repository';

@Injectable({ providedIn: 'root' })
export class PackagesService extends ListService<PackageListItem, PackagesQuery> {
  private readonly repository = inject(PACKAGE_REPOSITORY);

  protected fetch(query: PackagesQuery) {
    return this.repository.list(query);
  }

  /** The packages that sell any of these services, in one branch or in all. */
  selling(serviceIds: number[], branchId?: number) {
    return this.repository
      .list({ branchId, pageNumber: 1, pageSize: MAX_PAGE_SIZE })
      .pipe(map(({ data }) => (data ?? []).filter((item) => item.services.some(({ serviceId }) => serviceIds.includes(serviceId)))));
  }

  create(payload: CreatePackagePayload) {
    return this.mutate(this.repository.create(payload), 'PACKAGES.CREATED');
  }

  update(id: number, payload: PackagePayload) {
    return this.mutate(this.repository.update(id, payload), 'PACKAGES.UPDATED');
  }

  toggleStatus(item: PackageListItem) {
    return this.mutate(this.repository.toggleStatus(item.id), item.isActive ? 'PACKAGES.DEACTIVATED' : 'PACKAGES.ACTIVATED');
  }

  delete(id: number) {
    return this.mutate(this.repository.delete([id]), 'PACKAGES.DELETED', true);
  }
}
