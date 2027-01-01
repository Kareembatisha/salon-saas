import { Injectable } from '@angular/core';
import { reply } from '@shared/mock/mock-responses';
import { SettingsData, SettingsPayload } from '../model/settings.model';
import { SettingsRepository } from './settings.repository';

@Injectable({ providedIn: 'root' })
export class SettingsMockRepository implements SettingsRepository {
  private settings: SettingsData = {
    bookingWindowDays: 1,
    minimumNoticeMinutes: 60,
    slotMinutes: 30,
    bufferMinutes: 5,
    cancellationCutoffMinutes: 30,
    noShowFeePercent: 25,
    noShowAlertEnabled: true,
    noShowAlertThreshold: 3,
    updatedAt: null,
  };
  get() {
    return reply(structuredClone(this.settings));
  }

  update(payload: SettingsPayload) {
    this.settings = { ...this.settings, ...structuredClone(payload), updatedAt: new Date().toISOString() };
    return reply(null);
  }
}
