import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { RoleListItem, RolesQuery } from '../model/role.model';
import { ROLE_REPOSITORY } from '../repository/role.repository';

@Injectable({ providedIn: 'root' })
export class RolesService extends ListService<RoleListItem, RolesQuery> {
  private readonly repository = inject(ROLE_REPOSITORY);

  protected fetch(query: RolesQuery) {
    return this.repository.list({ ...query, includePermissions: true });
  }

  /** Every role, for pickers. */
  options() {
    return this.repository
      .list({ pageNumber: 1, pageSize: 100 })
      .pipe(map(({ data }) => (data ?? []).map((role) => ({ value: role.id, label: role.name }))));
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  create(name: string) {
    return this.mutate(this.repository.create(name), 'ROLES.CREATED');
  }

  rename(id: number, name: string) {
    return this.mutate(this.repository.rename(id, name), 'ROLES.RENAMED');
  }

  savePermissions(id: number, permissions: string[]) {
    return this.mutate(this.repository.setPermissions(id, permissions), 'ROLES.PERMISSIONS_SAVED');
  }

  delete(id: number) {
    return this.deleteMany([id]);
  }

  deleteMany(ids: number[]) {
    return this.mutate(this.repository.delete(ids), 'ROLES.DELETED', true);
  }
}
