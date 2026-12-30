import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ErrorNotifier } from '@shared/core/interceptors/error-notifier';
import { PlanMockRepository } from '../../plans/repository/plan-mock.repository';
import { SalonStatus } from '../model/salon.model';
import { SalonMockRepository } from './salon-mock.repository';

const status = (request: Parameters<typeof firstValueFrom>[0]) =>
  firstValueFrom(request).then(
    () => 200,
    (error: HttpErrorResponse) => error.status,
  );

describe('salon mock', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [{ provide: ErrorNotifier, useValue: { report: () => {} } }] }));

  const salons = () => TestBed.inject(SalonMockRepository);

  it('counts every state whatever the open tab shows', async () => {
    const { data, meta } = await firstValueFrom(salons().list({ status: SalonStatus.Pending, pageNumber: 1, pageSize: 10 }));
    expect(data?.length).toBe(2);
    expect(meta?.additionalData).toMatchObject({ pendingCount: 2, activeCount: 1, rejectedCount: 0 });
  });

  it('starts the trial on approval and refuses a second approval', async () => {
    expect(await status(salons().approve(1))).toBe(200);
    expect((await firstValueFrom(salons().byId(1))).data?.status).toBe(SalonStatus.Trial);
    expect(await status(salons().approve(1))).toBe(409);
  });

  it('refuses what the API would refuse', async () => {
    expect(await status(salons().reject(2, '  '))).toBe(400);
    expect(await status(salons().grantFreeMonths(3, 13))).toBe(400);
    expect(await status(salons().suspend(2))).toBe(409);
    expect(await status(salons().byId(99))).toBe(404);
  });

  it('keeps a plan with salons from being deleted', async () => {
    const plans = TestBed.inject(PlanMockRepository);
    expect(await status(plans.delete([1]))).toBe(409);
    expect(await status(plans.delete([3]))).toBe(200);
  });
});
