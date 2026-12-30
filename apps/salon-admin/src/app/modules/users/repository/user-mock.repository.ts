import { Injectable, inject } from '@angular/core';
import { MockDb, MockUser } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { CreateUserPayload, UpdateUserPayload, UsersQuery } from '../model/user.model';
import { UserRepository } from './user.repository';

@Injectable({ providedIn: 'root' })
export class UserMockRepository implements UserRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: UsersQuery) {
    const rows = this.db.users
      .filter((user) => (query.roleId === undefined || user.roleId === query.roleId) && (query.status === undefined || user.status === query.status))
      .filter((user) => matches(query.search, user.fullName, user.email))
      .map(({ id, fullName, email, roleId, status }) => ({ id, imageUrl: null, fullName, email, status, role: this.roleName(roleId) }));
    return replyPage(rows, query);
  }

  byId(id: number) {
    const user = this.db.users.find((item) => item.id === id);
    if (!user) return this.fail(404, 'User not found');
    const { branchIds, status, ...rest } = user;
    const branches = this.db.branches
      .filter((branch) => user.allBranches || branchIds.includes(branch.id))
      .map(({ id, nameAr, nameEn }) => ({ id, nameAr, nameEn }));
    return reply({ ...rest, imageUrl: null, role: this.roleName(user.roleId), branches });
  }

  create({ password, passwordConfirmation, ...payload }: CreateUserPayload) {
    if (this.taken(payload.email)) return this.fail(400, 'This email is already used', { email: 'This email is already used' }, true);
    this.db.users.push({ ...payload, id: this.db.nextId(), status: true });
    return reply(null);
  }

  update(id: number, { newPassword, newPasswordConfirmation, ...payload }: UpdateUserPayload) {
    const user = this.db.users.find((item) => item.id === id);
    if (!user) return this.fail(404, 'User not found');
    if (this.taken(payload.email, id)) return this.fail(400, 'This email is already used', { email: 'This email is already used' }, true);
    Object.assign(user, payload satisfies Partial<MockUser>);
    return reply(null);
  }

  toggleStatus(id: number) {
    const user = this.db.users.find((item) => item.id === id);
    if (!user) return this.fail(404, 'User not found');
    user.status = !user.status;
    return reply(null);
  }

  delete(ids: number[]) {
    this.db.users = this.db.users.filter((user) => !ids.includes(user.id));
    return reply(null);
  }

  private roleName(roleId: number): string {
    return this.db.roles.find((role) => role.id === roleId)?.name ?? '';
  }

  private taken(email: string, ownId?: number): boolean {
    return this.db.users.some((user) => user.id !== ownId && user.email.toLowerCase() === email.toLowerCase());
  }
}
