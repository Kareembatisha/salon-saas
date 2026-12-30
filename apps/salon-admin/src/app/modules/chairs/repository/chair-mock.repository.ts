import { Injectable, inject } from '@angular/core';
import { MockDb } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { CHAIR_NAME_MAX_LENGTH, ChairsQuery, CreateChairPayload } from '../model/chair.model';
import { ChairRepository } from './chair.repository';

@Injectable({ providedIn: 'root' })
export class ChairMockRepository implements ChairRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: ChairsQuery) {
    const inBranch = this.db.chairs.filter((chair) => query.branchId === undefined || chair.branchId === query.branchId);
    const rows = inBranch.filter(
      (chair) => (query.isActive === undefined || chair.isActive === query.isActive) && matches(query.search, chair.name),
    );
    const active = inBranch.filter((chair) => chair.isActive).length;
    return replyPage(rows, query, { active, inactive: inBranch.length - active });
  }

  create({ branchId, name }: CreateChairPayload) {
    const branch = this.db.branch(branchId);
    if (!branch) return this.fail(400, 'Resource not found', { branchId: 'Resource not found' });
    const problem = this.nameProblem(name, branchId);
    if (problem) return this.fail(400, problem, { name: problem });
    const id = this.db.nextId();
    this.db.chairs.push({ id, branchId, branchNameAr: branch.nameAr, branchNameEn: branch.nameEn, name: name.trim(), isActive: true });
    return reply(id);
  }

  rename(id: number, name: string) {
    const chair = this.db.chairs.find((item) => item.id === id);
    if (!chair) return this.fail(404, 'Chair not found');
    const problem = this.nameProblem(name, chair.branchId, id);
    if (problem) return this.fail(400, problem, { name: problem });
    chair.name = name.trim();
    return reply(null);
  }

  toggleStatus(id: number) {
    const chair = this.db.chairs.find((item) => item.id === id);
    if (!chair) return this.fail(404, 'Chair not found');
    if (chair.isActive && this.isLastActive(chair.branchId, [id])) {
      return this.fail(409, 'A branch needs at least one active chair');
    }
    chair.isActive = !chair.isActive;
    return reply(null);
  }

  delete(ids: number[]) {
    const gone = this.db.chairs.filter((chair) => ids.includes(chair.id));
    if (gone.some((chair) => chair.isActive && this.isLastActive(chair.branchId, ids))) {
      return this.fail(409, 'A branch needs at least one active chair');
    }
    this.db.chairs = this.db.chairs.filter((chair) => !ids.includes(chair.id));
    return reply(null);
  }

  private isLastActive(branchId: number, leaving: number[]): boolean {
    return !this.db.chairs.some((chair) => chair.branchId === branchId && chair.isActive && !leaving.includes(chair.id));
  }

  private nameProblem(name: string, branchId: number, ownId?: number): string | null {
    const value = name.trim();
    if (!value) return 'Name is required';
    if (value.length > CHAIR_NAME_MAX_LENGTH) return 'Name is too long';
    const taken = this.db.chairs.some(
      (chair) => chair.id !== ownId && chair.branchId === branchId && chair.name.toLowerCase() === value.toLowerCase(),
    );
    return taken ? 'This name is already used in the branch' : null;
  }
}
