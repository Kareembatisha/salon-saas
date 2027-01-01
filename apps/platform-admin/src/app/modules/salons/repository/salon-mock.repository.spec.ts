import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ErrorNotifier } from '@shared/core/interceptors/error-notifier';
import { PlatformDb } from '../../../mock/platform-db';
import { RequestStatus } from '../../requests/model/request.model';
import { SalonCreate, SalonStatus } from '../model/salon.model';
import { SalonMockRepository } from './salon-mock.repository';

const NEW: SalonCreate = {
  requestId: null,
  nameAr: 'صالون جديد',
  nameEn: 'New salon',
  slug: 'new-salon',
  phone: '+201012345678',
  ownerName: 'أحمد علي',
  ownerEmail: 'new@example.com',
};

describe('salon mock', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [{ provide: ErrorNotifier, useValue: { report: () => {} } }] }));

  const salons = () => TestBed.inject(SalonMockRepository);
  const refusedFields = (request: Parameters<typeof firstValueFrom>[0]) =>
    firstValueFrom(request).then(
      () => [],
      (error: HttpErrorResponse) => Object.keys(error.error.errors ?? {}),
    );

  it('counts both states whatever the open tab shows', async () => {
    const { data, meta } = await firstValueFrom(salons().list({ status: SalonStatus.Suspended, pageNumber: 1, pageSize: 10 }));
    expect(data).toHaveLength(1);
    expect(meta?.additionalData).toEqual({ activeCount: 4, suspendedCount: 1 });
  });

  it('creates an active salon whose owner has not signed in, and marks its request joined', async () => {
    const request = TestBed.inject(PlatformDb).data.requests[0];
    const { data } = await firstValueFrom(salons().create({ ...NEW, requestId: request.id }));
    const salon = (await firstValueFrom(salons().byId(data!.id))).data!;
    expect(salon.status).toBe(SalonStatus.Active);
    expect(salon.owner.hasSignedIn).toBe(false);
    expect(request.status).toBe(RequestStatus.Joined);
  });

  it('refuses a used link or email under its own field', async () => {
    expect(await refusedFields(salons().create({ ...NEW, slug: 'elegance' }))).toEqual(['Slug']);
    expect(await refusedFields(salons().create({ ...NEW, ownerEmail: 'YASSER@example.com' }))).toEqual(['OwnerEmail']);
  });

  it('keeps the email of an owner who already signed in', async () => {
    const salon = (await firstValueFrom(salons().byId(1))).data!;
    const { nameAr, nameEn, phone, owner } = salon;
    const update = { nameAr, nameEn, phone: phone!, ownerName: owner.fullName, ownerEmail: 'other@example.com' };
    expect(await refusedFields(salons().update(1, update))).toEqual(['OwnerEmail']);
  });
});
