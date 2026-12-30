import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { CreateUserPayload, UpdateUserPayload, UserListItem, UsersQuery } from '../model/user.model';
import { USER_REPOSITORY } from '../repository/user.repository';

@Injectable({ providedIn: 'root' })
export class UsersService extends ListService<UserListItem, UsersQuery> {
  private readonly repository = inject(USER_REPOSITORY);

  protected fetch(query: UsersQuery) {
    return this.repository.list(query);
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  create(payload: CreateUserPayload, failed: (error: HttpErrorResponse) => void) {
    return this.mutate(this.repository.create(payload), 'USERS.CREATED', false, failed);
  }

  update(id: number, payload: UpdateUserPayload, failed: (error: HttpErrorResponse) => void) {
    return this.mutate(this.repository.update(id, payload), 'USERS.UPDATED', false, failed);
  }

  toggleStatus(user: UserListItem) {
    return this.mutate(this.repository.toggleStatus(user.id), user.status ? 'USERS.DEACTIVATED' : 'USERS.ACTIVATED');
  }

  delete(id: number) {
    return this.deleteMany([id]);
  }

  deleteMany(ids: number[]) {
    return this.mutate(this.repository.delete(ids), 'USERS.DELETED', true);
  }
}
