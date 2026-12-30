import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { CouponListItem, CouponPayload, CouponsQuery } from '../model/coupon.model';
import { COUPON_REPOSITORY } from '../repository/coupon.repository';

@Injectable({ providedIn: 'root' })
export class CouponsService extends ListService<CouponListItem, CouponsQuery> {
  private readonly repository = inject(COUPON_REPOSITORY);

  protected fetch(query: CouponsQuery) {
    return this.repository.list(query);
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  create(payload: CouponPayload) {
    return this.mutate(this.repository.create(payload), 'COUPONS.CREATED');
  }

  update(id: number, payload: CouponPayload) {
    return this.mutate(this.repository.update(id, payload), 'COUPONS.UPDATED');
  }

  toggleStatus(coupon: CouponListItem) {
    return this.mutate(this.repository.toggleStatus(coupon.id), coupon.stoppedAt ? 'COUPONS.RESUMED' : 'COUPONS.STOPPED_DONE');
  }

  delete(id: number) {
    return this.deleteMany([id]);
  }

  deleteMany(ids: number[]) {
    return this.mutate(this.repository.delete(ids), 'COUPONS.DELETED', true);
  }
}
