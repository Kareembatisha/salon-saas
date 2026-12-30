import { Injectable, inject } from '@angular/core';
import { MockDb } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { BranchDetails, BranchPayload, BranchesQuery } from '../model/branch.model';
import { BranchRepository } from './branch.repository';

@Injectable({ providedIn: 'root' })
export class BranchMockRepository implements BranchRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: BranchesQuery) {
    const rows = this.db.branches
      .filter((branch) => query.isVisible === undefined || branch.isVisible === query.isVisible)
      .filter((branch) => matches(query.search, branch.nameAr, branch.nameEn, branch.address, branch.phone))
      .map((branch) => ({
        ...branch,
        barbersCount: this.db.barbersIn(branch.id),
        chairsCount: this.db.chairs.filter((chair) => chair.branchId === branch.id).length,
      }));
    return replyPage(rows, query);
  }

  byId(id: number) {
    const branch = this.db.branch(id);
    return branch ? reply<BranchDetails>(structuredClone(branch)) : this.fail(404, 'Branch not found');
  }

  create(payload: BranchPayload) {
    const id = this.db.nextId();
    this.db.branches.push({ ...payload, id, isVisible: false, createdAt: new Date().toISOString(), updatedAt: null });
    return reply(id);
  }

  update(id: number, payload: BranchPayload) {
    const branch = this.db.branch(id);
    if (!branch) return this.fail(404, 'Branch not found');
    Object.assign(branch, payload, { updatedAt: new Date().toISOString() });
    return reply(null);
  }

  toggleStatus(id: number) {
    const branch = this.db.branch(id);
    if (!branch) return this.fail(404, 'Branch not found');
    if (!branch.isVisible && !this.db.chairs.some((chair) => chair.branchId === id && chair.isActive)) {
      return this.fail(400, 'Add an active chair before showing the branch');
    }
    branch.isVisible = !branch.isVisible;
    return reply(null);
  }

  delete(ids: number[]) {
    if (ids.some((id) => this.db.chairs.some((chair) => chair.branchId === id) || this.db.barbersIn(id))) {
      return this.fail(409, 'The branch still has chairs or barbers. Hide it instead.');
    }
    this.db.branches = this.db.branches.filter((branch) => !ids.includes(branch.id));
    return reply(null);
  }
}
