import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { Chair, ChairsQuery, CreateChairPayload } from '../model/chair.model';
import { CHAIR_REPOSITORY } from '../repository/chair.repository';

@Injectable({ providedIn: 'root' })
export class ChairsService extends ListService<Chair, ChairsQuery> {
  private readonly repository = inject(CHAIR_REPOSITORY);

  protected fetch(query: ChairsQuery) {
    return this.repository.list(query);
  }

  create(payload: CreateChairPayload) {
    return this.mutate(this.repository.create(payload), 'CHAIRS.CREATED');
  }

  rename(id: number, name: string) {
    return this.mutate(this.repository.rename(id, name), 'CHAIRS.UPDATED');
  }

  toggleStatus(chair: Chair) {
    return this.mutate(this.repository.toggleStatus(chair.id), chair.isActive ? 'CHAIRS.DEACTIVATED' : 'CHAIRS.ACTIVATED');
  }

  delete(id: number) {
    return this.mutate(this.repository.delete([id]), 'CHAIRS.DELETED', true);
  }
}
