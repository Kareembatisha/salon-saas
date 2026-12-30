import { Injectable, inject } from '@angular/core';
import { cairoToday } from '@shared/utils/date';
import { MockCoupon, MockDb } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { CouponDetails, CouponPayload, CouponStatus, CouponsQuery } from '../model/coupon.model';
import { CouponRepository } from './coupon.repository';

@Injectable({ providedIn: 'root' })
export class CouponMockRepository implements CouponRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: CouponsQuery) {
    const inBranch = this.db.coupons.filter(
      (coupon) => query.branchId === undefined || coupon.allBranches || coupon.branchIds.includes(query.branchId),
    );
    const count = (...statuses: CouponStatus[]) => inBranch.filter((coupon) => statuses.includes(statusOf(coupon))).length;
    const rows = inBranch
      .filter((coupon) => matches(query.search, coupon.code, coupon.nameAr, coupon.nameEn))
      .map((coupon) => ({ ...coupon, status: statusOf(coupon) }))
      .filter((coupon) => !query.statuses || query.statuses.includes(coupon.status));
    return replyPage(rows, query, {
      all: inBranch.length,
      active: count(CouponStatus.Active),
      scheduled: count(CouponStatus.Scheduled),
      ended: count(CouponStatus.Ended, CouponStatus.LimitReached),
      stopped: count(CouponStatus.Stopped),
    });
  }

  byId(id: number) {
    const coupon = this.db.coupons.find((item) => item.id === id);
    if (!coupon) return this.fail(404, 'Coupon not found');
    const branches = this.db.branches
      .filter((branch) => coupon.branchIds.includes(branch.id))
      .map(({ id, nameAr, nameEn }) => ({ id, nameAr, nameEn }));
    return reply<CouponDetails>({
      ...coupon,
      status: statusOf(coupon),
      branches,
      remainingCount: coupon.usageLimit === null ? null : coupon.usageLimit - coupon.usedCount,
      totalDiscount: coupon.usedCount * 25,
      createdAt: coupon.startDate,
    });
  }

  create(payload: CouponPayload) {
    if (this.taken(payload.code)) return this.fail(400, 'This code is already used', { code: 'This code is already used' });
    const id = this.db.nextId();
    this.db.coupons.push({ ...payload, id, code: payload.code.toUpperCase(), usedCount: 0, stoppedAt: null });
    return reply(id);
  }

  update(id: number, payload: CouponPayload) {
    const coupon = this.db.coupons.find((item) => item.id === id);
    if (!coupon) return this.fail(404, 'Coupon not found');
    if (this.taken(payload.code, id)) return this.fail(400, 'This code is already used', { code: 'This code is already used' });
    if (payload.usageLimit !== null && payload.usageLimit < coupon.usedCount) {
      return this.fail(400, 'The limit is below what was used', { usageLimit: 'The limit is below what was used' });
    }
    Object.assign(coupon, payload, { code: payload.code.toUpperCase() });
    return reply(null);
  }

  toggleStatus(id: number) {
    const coupon = this.db.coupons.find((item) => item.id === id);
    if (!coupon) return this.fail(404, 'Coupon not found');
    coupon.stoppedAt = coupon.stoppedAt ? null : new Date().toISOString();
    return reply(null);
  }

  delete(ids: number[]) {
    if (this.db.coupons.some((coupon) => ids.includes(coupon.id) && coupon.usedCount > 0)) {
      return this.fail(409, 'A used coupon cannot be deleted. Stop it instead.');
    }
    this.db.coupons = this.db.coupons.filter((coupon) => !ids.includes(coupon.id));
    return reply(null);
  }

  private taken(code: string, ownId?: number): boolean {
    return this.db.coupons.some((coupon) => coupon.id !== ownId && coupon.code === code.toUpperCase());
  }
}

function statusOf({ stoppedAt, endDate, startDate, usageLimit, usedCount }: MockCoupon): CouponStatus {
  const today = cairoToday();
  if (stoppedAt) return CouponStatus.Stopped;
  if (endDate && endDate < today) return CouponStatus.Ended;
  if (usageLimit !== null && usedCount >= usageLimit) return CouponStatus.LimitReached;
  return startDate > today ? CouponStatus.Scheduled : CouponStatus.Active;
}
