import { Injectable } from '@angular/core';
import { createDb } from './db';

/** One copy for every mock, so adding a salon shows on the home page too. */
@Injectable({ providedIn: 'root' })
export class PlatformDb {
  readonly data = createDb();
}
