import { Injectable, inject, signal } from '@angular/core';
import { PublicPlan } from '../model/public-plan.model';
import { PUBLIC_PLANS_REPOSITORY } from '../repository/public-plans.repository';

@Injectable({ providedIn: 'root' })
export class PublicPlansService {
  private readonly repository = inject(PUBLIC_PLANS_REPOSITORY);
  private readonly state = signal<{ plans: PublicPlan[]; status: 'loading' | 'ready' | 'error' }>({ plans: [], status: 'loading' });
  readonly view = this.state.asReadonly();

  load(): void {
    this.state.update((state) => ({ ...state, status: 'loading' }));
    this.repository.list().subscribe({
      next: (response) => this.state.set({ plans: response.data ?? [], status: 'ready' }),
      error: () => this.state.update((state) => ({ ...state, status: 'error' })),
    });
  }
}
