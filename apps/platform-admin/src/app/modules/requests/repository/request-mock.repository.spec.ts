import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ErrorNotifier } from '@shared/core/interceptors/error-notifier';
import { RequestStatus } from '../model/request.model';
import { RequestMockRepository } from './request-mock.repository';

describe('join request mock', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [{ provide: ErrorNotifier, useValue: { report: () => {} } }] }));

  const requests = () => TestBed.inject(RequestMockRepository);
  const list = (query: object = {}) => firstValueFrom(requests().list({ pageNumber: 1, pageSize: 10, ...query }));

  it('lists newest first and counts every state whatever the open tab shows', async () => {
    const { data, meta } = await list({ status: RequestStatus.New });
    expect(data!.map((row) => row.status)).toEqual([RequestStatus.New, RequestStatus.New]);
    expect(data![0].createdAt > data![1].createdAt).toBe(true);
    expect(meta?.additionalData).toEqual({ newCount: 2, contactedCount: 1, joinedCount: 1, rejectedCount: 1 });
  });

  it('searches the salon, the contact, the phone and the area', async () => {
    for (const search of ['Classic', 'محمود', '01234567891', 'التجمع']) expect((await list({ search })).data).toHaveLength(1);
  });

  it('deletes all of the asked requests or none', async () => {
    const [first] = (await list()).data!;
    const refused = firstValueFrom(requests().remove([first.id, 999])).catch((error: HttpErrorResponse) => error.status);
    expect(await refused).toBe(404);
    expect((await list()).meta?.totalCount).toBe(5);
    await firstValueFrom(requests().remove([first.id]));
    expect((await list()).meta?.totalCount).toBe(4);
  });
});
