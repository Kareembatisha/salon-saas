import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { BranchStore } from '../../../shared/branch/branch.store';
import { CHAIR_REPOSITORY } from '../../chairs/repository/chair.repository';
import { BranchDetails, BranchListItem, BranchPayload, BranchesQuery } from '../model/branch.model';
import { BRANCH_REPOSITORY } from '../repository/branch.repository';

@Injectable({ providedIn: 'root' })
export class BranchesService extends ListService<BranchListItem, BranchesQuery> {
  private readonly repository = inject(BRANCH_REPOSITORY);
  private readonly store = inject(BranchStore);
  private readonly chairs = inject(CHAIR_REPOSITORY);

  protected fetch(query: BranchesQuery) {
    return this.repository.list(query);
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  create(payload: BranchPayload) {
    return this.mutate(this.repository.create(payload), 'BRANCHES.CREATED').pipe(
      tap((result) => result?.data && this.store.upsert(toStoreBranch(result.data, payload))),
    );
  }

  update(id: number, payload: BranchPayload) {
    return this.mutate(this.repository.update(id, payload), 'BRANCHES.UPDATED').pipe(
      tap((result) => result && this.store.upsert(toStoreBranch(id, payload))),
    );
  }

  toggleStatus(branch: Pick<BranchDetails, 'id' | 'isVisible'>): Observable<unknown> {
    return this.mutate(this.repository.toggleStatus(branch.id), branch.isVisible ? 'BRANCHES.HIDDEN_DONE' : 'BRANCHES.SHOWN_DONE');
  }

  /** A branch cannot be shown without one. Unknown counts as yes, so nothing is claimed. */
  hasActiveChair(branchId: number): Observable<boolean> {
    return this.chairs.list({ pageNumber: 1, pageSize: 1, branchId, isActive: true }).pipe(
      map(({ data }) => !!data?.length),
      catchError(() => of(true)),
    );
  }

  delete(id: number) {
    return this.mutate(this.repository.delete([id]), 'BRANCHES.DELETED', true).pipe(tap((result) => result && this.store.remove(id)));
  }
}

/** What the header's branch switcher shows. */
const toStoreBranch = (id: number, { nameAr, nameEn }: BranchPayload) => ({ id, name: { ar: nameAr, en: nameEn } });
