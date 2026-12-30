import { Injectable, inject } from '@angular/core';
import { MockDb } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { ALL_PERMISSIONS } from '../../../shared/auth/permissions';
import { PermissionModule, RolesQuery } from '../model/role.model';
import { RoleRepository } from './role.repository';

@Injectable({ providedIn: 'root' })
export class RoleMockRepository implements RoleRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: RolesQuery) {
    const rows = this.db.roles
      .filter((role) => matches(query.search, role.name))
      .map(({ id, name, permissions }) => ({
        id,
        name,
        countUsers: this.users(id),
        permissions: query.includePermissions ? permissions : [],
      }));
    return replyPage(rows, query);
  }

  byId(id: number) {
    const role = this.db.roles.find((item) => item.id === id);
    if (!role) return this.fail(404, 'Role not found');
    const modules: PermissionModule[] = [];
    for (const value of ALL_PERMISSIONS) {
      const [module, name] = value.split('.');
      let entry = modules.find((item) => item.module === module);
      if (!entry) modules.push((entry = { module, permissions: [] }));
      entry.permissions.push({ name, value, isEnabled: role.permissions.includes(value) });
    }
    return reply({ id, name: role.name, countUsers: this.users(id), modules });
  }

  create(name: string) {
    if (this.taken(name)) return this.fail(400, 'This name is already used', { name: 'This name is already used' });
    this.db.roles.push({ id: this.db.nextId(), name, permissions: [] });
    return reply(null);
  }

  rename(id: number, name: string) {
    const role = this.db.roles.find((item) => item.id === id);
    if (!role) return this.fail(404, 'Role not found');
    if (this.taken(name, id)) return this.fail(400, 'This name is already used', { name: 'This name is already used' });
    role.name = name;
    return reply(null);
  }

  setPermissions(id: number, permissions: string[]) {
    const role = this.db.roles.find((item) => item.id === id);
    if (!role) return this.fail(404, 'Role not found');
    role.permissions = [...permissions];
    return reply(null);
  }

  delete(ids: number[]) {
    if (ids.some((id) => this.users(id) > 0)) return this.fail(409, 'A role with users cannot be deleted');
    this.db.roles = this.db.roles.filter((role) => !ids.includes(role.id));
    return reply(null);
  }

  private users(roleId: number): number {
    return this.db.users.filter((user) => user.roleId === roleId).length;
  }

  private taken(name: string, ownId?: number): boolean {
    return this.db.roles.some((role) => role.id !== ownId && role.name.toLowerCase() === name.toLowerCase());
  }
}
