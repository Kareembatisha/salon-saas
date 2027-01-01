import { Injectable } from '@angular/core';
import { reply } from '@shared/mock/mock-responses';
import { SalonRequest } from '../model/salon-request.model';
import { ISalonRequestRepository } from './salon-request.repository';

/** Like the backend: a phone that already asked gets the same success. */
@Injectable()
export class SalonRequestMockRepository implements ISalonRequestRepository {
  send(_request: SalonRequest) {
    return reply(null);
  }
}
