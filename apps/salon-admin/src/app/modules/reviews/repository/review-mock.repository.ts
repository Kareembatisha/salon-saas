import { Injectable, inject } from '@angular/core';
import { MockDb } from '../../../mock/db';
import { matches, reply, replyPage } from '@shared/mock/mock-responses';
import { ReportReason, ReviewTab, ReviewsQuery } from '../model/review.model';
import { ReviewRepository } from './review.repository';

const REPORTERS: [string, ReportReason, string][] = [
  ['مصطفى عادل', ReportReason.Offensive, 'تعليق غير لائق'],
  ['كريم حسن', ReportReason.Spam, 'نفس التعليق مكتوب عند صالون تاني'],
  ['عمرو فتحي', ReportReason.Other, 'صاحب التعليق ما حضرش في الميعاد'],
];

@Injectable({ providedIn: 'root' })
export class ReviewMockRepository implements ReviewRepository {
  private readonly db = inject(MockDb);

  list(query: ReviewsQuery) {
    const inBranch = this.db.reviews.filter((r) => query.branchId === undefined || r.branchId === query.branchId);
    const rows = inBranch
      .filter((r) => query.tab === ReviewTab.All || (query.tab === ReviewTab.Reported ? r.openReportsCount > 0 : r.isHidden === (query.tab === ReviewTab.Hidden)))
      .filter((r) => (query.stars === undefined || r.barberRating === query.stars) && (!query.lowRatingOnly || r.barberRating <= 2 || r.branchRating <= 2) && matches(query.search, r.customerName, r.comment))
      .filter((r) => query.barberId === undefined || r.barberName === this.db.barbers.find((b) => b.id === query.barberId)?.fullName)
      .map(({ serviceIds, ...r }) => {
        const branch = this.db.branch(r.branchId);
        const items = this.db.services.filter((service) => serviceIds.includes(service.id)).map(({ nameAr, nameEn }) => ({ nameAr, nameEn }));
        const reports = REPORTERS.slice(0, r.openReportsCount).map(([customerName, reason, note], index) => ({ id: r.id * 10 + index, customerName, reason, note, createdAt: r.createdAt, resolvedAt: null, resolvedByName: null }));
        return { ...r, items, isLowRating: r.barberRating <= 2 || r.branchRating <= 2, branchNameAr: branch?.nameAr ?? '', branchNameEn: branch?.nameEn ?? '', reports };
      });
    return replyPage(rows, query, { reportedCount: inBranch.filter((r) => r.openReportsCount > 0).length });
  }

  hide(ids: number[], note?: string) {
    return this.patch(ids, { isHidden: true, openReportsCount: 0, hiddenAt: new Date().toISOString(), hiddenByName: 'أحمد سامي', hideNote: note ?? null });
  }

  show(ids: number[]) {
    return this.patch(ids, { isHidden: false, hiddenAt: null, hiddenByName: null, hideNote: null });
  }

  dismissReports(ids: number[]) {
    return this.patch(ids, { openReportsCount: 0 });
  }

  private patch(ids: number[], change: Partial<MockDb['reviews'][number]>) {
    this.db.reviews.filter((r) => ids.includes(r.id)).forEach((r) => Object.assign(r, change));
    return reply(null);
  }
}
