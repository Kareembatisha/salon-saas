import { Injectable } from '@angular/core';
import { reply } from '@shared/mock/mock-responses';
import { Policies, PointsDiscountLimit, PointsExpiry, SettingsData, SettingsPayload } from '../model/settings.model';
import { SettingsRepository } from './settings.repository';

@Injectable({ providedIn: 'root' })
export class SettingsMockRepository implements SettingsRepository {
  private settings: SettingsData = {
    bookingWindowDays: 14,
    minimumNoticeMinutes: 60,
    slotMinutes: 30,
    bufferMinutes: 5,
    cancellationCutoffMinutes: 0,
    noShowFeePercent: 25,
    pointsEnabled: true,
    pointsEarnAmount: 10,
    pointsValuePerTen: 5,
    pointsMinToRedeem: 50,
    pointsDiscountLimit: PointsDiscountLimit.None,
    pointsDiscountLimitValue: null,
    pointsExpiry: PointsExpiry.Never,
    reminderMinutesBefore: 60,
    reviewRequestDelayMinutes: 60,
    cancelReasons: [
      { id: 1, nameAr: 'ظروف طارئة', nameEn: 'Emergency' },
      { id: 2, nameAr: 'تغيير الموعد', nameEn: 'Change of time' },
    ],
    noShowAlertEnabled: true,
    noShowAlertThreshold: 3,
    cardEnabled: true,
    walletEnabled: true,
    updatedAt: null,
  };
  private texts: Policies = {
    termsAr: '<p>بحجزك من التطبيق فإنك توافق على مواعيد الصالون وسياسة الإلغاء.</p>',
    termsEn: '<p>By booking in the app you accept the salon hours and cancellation policy.</p>',
    privacyPolicyAr: '<p>بنستخدم رقمك لتأكيد الحجز وإرسال التذكير فقط.</p>',
    privacyPolicyEn: '<p>We use your phone number only to confirm and remind.</p>',
  };

  get() {
    return reply(structuredClone(this.settings));
  }

  update(payload: SettingsPayload) {
    this.settings = { ...this.settings, ...structuredClone(payload), updatedAt: new Date().toISOString() };
    return reply(null);
  }

  policies() {
    return reply({ ...this.texts });
  }

  updatePolicies(payload: Policies) {
    this.texts = { ...payload };
    return reply(null);
  }
}
