import { Injectable, inject } from '@angular/core';
import { MockDb } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { CreatePackagePayload, PackagePayload, PackagesQuery } from '../model/package.model';
import { PackageRepository } from './package.repository';

@Injectable({ providedIn: 'root' })
export class PackageMockRepository implements PackageRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: PackagesQuery) {
    const inBranch = this.db.packages.filter((item) => query.branchId === undefined || item.branchId === query.branchId);
    const rows = inBranch
      .filter((item) => (query.isActive === undefined || item.isActive === query.isActive) && matches(query.search, item.nameAr, item.nameEn))
      .map((item) => ({ ...item, ...this.db.bundle(item.branchId, item.serviceIds) }));
    return replyPage(rows, query, { total: inBranch.length, active: inBranch.filter((item) => item.isActive).length });
  }

  create(payload: CreatePackagePayload) {
    const problem = this.problem(payload.branchId, payload);
    if (problem) return this.fail(400, problem, { price: problem });
    const id = this.db.nextId();
    this.db.packages.push({ ...payload, id, isActive: true });
    return reply(id);
  }

  update(id: number, payload: PackagePayload) {
    const item = this.db.packages.find((entry) => entry.id === id);
    if (!item) return this.fail(404, 'Package not found');
    const problem = this.problem(item.branchId, payload);
    if (problem) return this.fail(400, problem, { price: problem });
    Object.assign(item, payload);
    return reply(null);
  }

  toggleStatus(id: number) {
    const item = this.db.packages.find((entry) => entry.id === id);
    if (!item) return this.fail(404, 'Package not found');
    if (!item.isActive && !this.db.allActive(item.branchId, item.serviceIds)) return this.fail(400, 'A chosen service is stopped in this branch');
    item.isActive = !item.isActive;
    return reply(null);
  }

  delete(ids: number[]) {
    this.db.packages = this.db.packages.filter((item) => !ids.includes(item.id));
    return reply(null);
  }

  private problem(branchId: number, { serviceIds, price }: PackagePayload): string | null {
    if (serviceIds.length < 2) return 'A package needs at least two services';
    if (!this.db.allActive(branchId, serviceIds)) return 'A chosen service is stopped in this branch';
    return price < this.db.bundle(branchId, serviceIds).originalPrice ? null : 'The price must be below the services total';
  }
}
