import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { mergeMap, throwError, timer } from 'rxjs';
import { MOCK_DELAY_MS, reply } from '@shared/mock/mock-responses';
import { SalonRequest } from '../model/salon-request.model';
import { ISalonRequestRepository } from './salon-request.repository';

/** Like the backend: one waiting request per phone number. */
@Injectable()
export class SalonRequestMockRepository implements ISalonRequestRepository {
  private readonly waiting = new Set<string>();

  send(request: SalonRequest) {
    if (this.waiting.has(request.phoneNumber)) {
      return timer(MOCK_DELAY_MS).pipe(mergeMap(() => throwError(() => new HttpErrorResponse({ status: 409 }))));
    }
    this.waiting.add(request.phoneNumber);
    return reply(null);
  }
}
