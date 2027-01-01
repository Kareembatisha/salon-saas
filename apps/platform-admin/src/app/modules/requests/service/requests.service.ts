import { Injectable, inject } from '@angular/core';
import { tap } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { JoinRequest, RequestStatus, RequestsQuery } from '../model/request.model';
import { REQUEST_REPOSITORY } from '../repository/request.repository';

@Injectable({ providedIn: 'root' })
export class RequestsService extends ListService<JoinRequest, RequestsQuery> {
  private readonly repository = inject(REQUEST_REPOSITORY);

  protected fetch(query: RequestsQuery) {
    return this.repository.list(query);
  }

  setStatus(id: number, status: RequestStatus) {
    return this.mutate(this.repository.setStatus(id, status), 'REQUESTS.STATUS_SAVED');
  }

  remove(ids: number[]) {
    const emptiesPage = ids.length >= this.rows().length && this.query().pageNumber > 1;
    return this.mutate(this.repository.remove(ids), 'REQUESTS.DELETED').pipe(
      tap((done) => {
        if (done && emptiesPage) this.setPage(this.query().pageNumber - 1);
      }),
    );
  }
}
