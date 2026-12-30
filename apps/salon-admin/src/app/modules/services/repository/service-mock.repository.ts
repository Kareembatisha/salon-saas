import { Injectable, inject } from '@angular/core';
import { MockDb, MockService } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { AdjustPricesPayload, CopyPricesPayload, ServiceDetails, ServicePayload, ServicesQuery } from '../model/service.model';
import { applyPercentage } from '../utils/service-price';
import { ServiceRepository } from './service.repository';

const UNPRICED = { isPriced: false, durationMinutes: null, price: null, isActive: false };

@Injectable({ providedIn: 'root' })
export class ServiceMockRepository implements ServiceRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: ServicesQuery) {
    const branchId = query.branchId ?? this.db.branches[0].id;
    const all = this.db.services.map(({ id, nameAr, nameEn, prices }) => ({ id, nameAr, nameEn, pricing: prices[branchId] ?? UNPRICED }));
    const rows = all.filter(
      (row) => (query.isActive === undefined || row.pricing.isActive === query.isActive) && matches(query.search, row.nameAr, row.nameEn),
    );
    return replyPage(rows, query, {
      total: all.length,
      active: all.filter((row) => row.pricing.isActive).length,
      unpriced: all.filter((row) => !row.pricing.isPriced).length,
    });
  }

  byId(id: number) {
    const service = this.find(id);
    if (!service) return this.fail(404, 'Service not found');
    const branches = this.db.branches.map((branch) => ({
      branchId: branch.id,
      branchNameAr: branch.nameAr,
      branchNameEn: branch.nameEn,
      ...(service.prices[branch.id] ?? UNPRICED),
    }));
    return reply<ServiceDetails>({ id, nameAr: service.nameAr, nameEn: service.nameEn, branches });
  }

  create(payload: ServicePayload) {
    if (this.taken(payload)) return this.fail(400, 'A service with this name exists', { nameAr: 'A service with this name exists' });
    const id = this.db.nextId();
    this.db.services.push({ id, nameAr: payload.nameAr, nameEn: payload.nameEn, prices: toPrices(payload) });
    return reply(id);
  }

  update(id: number, payload: ServicePayload) {
    const service = this.find(id);
    if (!service) return this.fail(404, 'Service not found');
    if (this.taken(payload, id)) return this.fail(400, 'A service with this name exists', { nameAr: 'A service with this name exists' });
    Object.assign(service, { nameAr: payload.nameAr, nameEn: payload.nameEn, prices: { ...service.prices, ...toPrices(payload) } });
    return reply(null);
  }

  delete(ids: number[]) {
    this.db.services = this.db.services.filter((service) => !ids.includes(service.id));
    return reply(null);
  }

  setStatus(id: number, branchIds: number[], isActive: boolean) {
    const service = this.find(id);
    if (!service) return this.fail(404, 'Service not found');
    if (branchIds.some((branchId) => !service.prices[branchId])) return this.fail(400, 'The service has no price in this branch');
    branchIds.forEach((branchId) => (service.prices[branchId] = { ...service.prices[branchId], isActive }));
    return reply(null);
  }

  copyPrices({ sourceBranchId, targetBranchId }: CopyPricesPayload) {
    if (sourceBranchId === targetBranchId) return this.fail(400, 'Choose two different branches');
    const source = this.db.services.filter((service) => service.prices[sourceBranchId]);
    if (!source.length) return this.fail(400, 'The source branch has no prices to copy');
    source.forEach((service) => (service.prices[targetBranchId] = { ...service.prices[sourceBranchId] }));
    return reply(null);
  }

  adjustPrices({ branchId, percentage, serviceIds }: AdjustPricesPayload) {
    for (const service of this.db.services) {
      const pricing = service.prices[branchId];
      if (!pricing?.price || (serviceIds.length && !serviceIds.includes(service.id))) continue;
      service.prices[branchId] = { ...pricing, price: applyPercentage(pricing.price, percentage) };
    }
    return reply(null);
  }

  private find(id: number): MockService | undefined {
    return this.db.services.find((service) => service.id === id);
  }

  private taken({ nameAr, nameEn }: ServicePayload, ownId?: number): boolean {
    return this.db.services.some(
      (service) => service.id !== ownId && (service.nameAr === nameAr || service.nameEn.toLowerCase() === nameEn.toLowerCase()),
    );
  }
}

const toPrices = ({ branches }: ServicePayload): MockService['prices'] =>
  Object.fromEntries(branches.map(({ branchId, ...pricing }) => [branchId, { ...pricing, isPriced: true }]));
