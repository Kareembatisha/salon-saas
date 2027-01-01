import { Injectable, inject } from '@angular/core';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { PlatformDb } from '../../../mock/platform-db';
import { RequestStatus } from '../../requests/model/request.model';
import { SalonCreate, SalonDetails, SalonListItem, SalonStatus, SalonUpdate, SalonsQuery } from '../model/salon.model';
import { SalonRepository } from './salon.repository';

const TAKEN_SLUG = 'This link is already used by another salon.';
const TAKEN_EMAIL = 'This email already belongs to an account.';

const listItem = ({ slug: _slug, owner: _owner, setup: _setup, ...item }: SalonDetails): SalonListItem => item;

/** Behaves like the platform's salon endpoints. */
@Injectable({ providedIn: 'root' })
export class SalonMockRepository implements SalonRepository {
  private readonly db = inject(PlatformDb);
  private readonly fail = mockFailure();

  list(query: SalonsQuery) {
    const found = this.db.data.salons
      .filter((salon) => {
        const owner = salon.owner.email;
        return matches(query.search, salon.nameAr, salon.nameEn, salon.phone, owner);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rows = found.filter((salon) => query.status === undefined || salon.status === query.status);
    const count = (status: SalonStatus) => found.filter((salon) => salon.status === status).length;
    return replyPage(rows.map(listItem), query, {
      activeCount: count(SalonStatus.Active),
      suspendedCount: count(SalonStatus.Suspended),
    });
  }

  byId(id: number) {
    const salon = this.find(id);
    return salon ? reply(structuredClone(salon)) : this.fail(404, 'Not found.');
  }

  create({ requestId, slug, ownerName, ownerEmail, ...details }: SalonCreate) {
    const salons = this.db.data.salons;
    if (salons.some((salon) => salon.slug === slug)) return this.refuse('Slug', TAKEN_SLUG);
    if (this.emailTaken(ownerEmail)) return this.refuse('OwnerEmail', TAKEN_EMAIL);

    const request = this.db.data.requests.find((item) => item.id === requestId);
    if (requestId !== null && !request) return this.refuse('RequestId', 'Not found.');
    if (request) request.status = RequestStatus.Joined;

    const id = Math.max(0, ...salons.map((salon) => salon.id)) + 1;
    salons.push({
      ...details,
      id,
      slug,
      status: SalonStatus.Active,
      bookingsLast7Days: 0,
      lastBookingAt: null,
      createdAt: new Date().toISOString().slice(0, 19),
      owner: { fullName: ownerName, email: ownerEmail, hasSignedIn: false },
      setup: { hasBranch: false, hasChair: false, hasBarber: false, hasService: false },
    });
    return reply({ id });
  }

  update(id: number, { ownerName, ownerEmail, ...details }: SalonUpdate) {
    const salon = this.find(id);
    if (!salon) return this.fail(404, 'Not found.');
    if (ownerEmail !== salon.owner.email) {
      if (salon.owner.hasSignedIn) return this.refuse('OwnerEmail', 'The email cannot change after the owner has signed in.');
      if (this.emailTaken(ownerEmail)) return this.refuse('OwnerEmail', TAKEN_EMAIL);
    }
    Object.assign(salon, details);
    salon.owner = { ...salon.owner, fullName: ownerName, email: ownerEmail };
    return reply(null);
  }

  setStatus(id: number, status: SalonStatus) {
    const salon = this.find(id);
    if (!salon) return this.fail(404, 'Not found.');
    salon.status = status;
    return reply(null);
  }

  private find(id: number) {
    return this.db.data.salons.find((salon) => salon.id === id);
  }

  private emailTaken(email: string): boolean {
    return this.db.data.salons.some((salon) => salon.owner.email.toLowerCase() === email.toLowerCase());
  }

  /** A field error: the form shows it, so no toast. */
  private refuse(field: string, message: string) {
    return this.fail(400, message, { [field]: message }, true);
  }
}
