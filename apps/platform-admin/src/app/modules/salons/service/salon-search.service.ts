import { Injectable, signal } from '@angular/core';

/** What the header's search box asked for, until the salons list picks it up. */
@Injectable({ providedIn: 'root' })
export class SalonSearch {
  private readonly asked = signal<string | null>(null);
  readonly term = this.asked.asReadonly();

  ask(term: string): void {
    this.asked.set(term);
  }

  taken(): void {
    this.asked.set(null);
  }
}
