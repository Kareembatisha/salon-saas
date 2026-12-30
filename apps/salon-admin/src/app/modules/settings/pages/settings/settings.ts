import { EXAMPLE_BOOKING_TOTAL, maxDiscountExample, noShowExample } from '../../utils/settings-examples';
import { LoadError } from '@shared/components/load-error/load-error';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SelectField } from '@shared/components/select-field/select-field';
import { TextField } from '@shared/components/text-field/text-field';
import { RichEditor } from '@shared/components/rich-editor/rich-editor';
import { RowAction } from '@shared/components/row-action/row-action';
import { HasUnsavedChanges } from '@shared/core/guards/unsaved-changes.guard';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { translations } from '@shared/core/i18n/translations';
import {
  BOOKING_WINDOW_DAYS,
  POLICY_FIELDS,
  Policies,
  PointsDiscountLimit,
  PointsExpiry,
  REASONS_MAX,
  REMINDER_MINUTES,
  SettingsData,
} from '../../model/settings.model';
import { SettingsService } from '../../service/settings.service';
import { validateSettings } from '../../utils/settings-validation';

type Tab = 'general' | 'policies';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, ButtonModule, ToggleSwitchModule, PageHeader, SelectField, TextField, RichEditor, RowAction, HasPermission, LoadError],
  host: { '(window:beforeunload)': 'warn($event)' },
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements HasUnsavedChanges {
  private readonly feedback = inject(FeedbackService);
  protected readonly service = inject(SettingsService);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.Setting;
  protected readonly Limit = PointsDiscountLimit;
  protected readonly policyFields = POLICY_FIELDS;
  protected readonly reasonsMax = REASONS_MAX;
  protected readonly tab = signal<Tab>('general');
  protected readonly failed = signal(false);
  protected readonly submitted = signal(false);

  private readonly saved = signal<SettingsData | null>(null);
  protected readonly draft = signal<SettingsData | null>(null);
  private readonly savedPolicies = signal<Policies | null>(null);
  protected readonly policies = signal<Policies | null>(null);

  protected readonly dirty = computed(() => {
    const [now, before] = this.tab() === 'general' ? [this.draft(), this.saved()] : [this.policies(), this.savedPolicies()];
    return JSON.stringify(now) !== JSON.stringify(before);
  });
  /** Both tabs: leaving the page loses whichever was touched. */
  private readonly unsaved = computed(
    () => JSON.stringify([this.draft(), this.policies()]) !== JSON.stringify([this.saved(), this.savedPolicies()]),
  );
  private readonly problems = computed(() => (this.draft() ? validateSettings(this.draft()!) : {}));

  protected readonly windows = computed(() => BOOKING_WINDOW_DAYS.map((value) => ({ value, label: this.t('SETTINGS.DAYS', { count: value }) })));
  protected readonly reminders = computed(() => REMINDER_MINUTES.map((value) => ({ value, label: this.t(`SETTINGS.REMINDER_${value}`) })));
  protected readonly limits = computed(() =>
    [PointsDiscountLimit.None, PointsDiscountLimit.Percent, PointsDiscountLimit.Fixed].map((value) => ({ value, label: this.t(`SETTINGS.LIMIT_${value}`) })),
  );
  protected readonly expiries = computed(() =>
    [PointsExpiry.Never, PointsExpiry.After6Months, PointsExpiry.After12Months].map((value) => ({ value, label: this.t(`SETTINGS.EXPIRY_${value}`) })),
  );

  protected readonly penaltyExample = computed(() => {
    const percent = this.draft()?.noShowFeePercent ?? NaN;
    return percent >= 0 && percent <= 100 ? this.t('SETTINGS.PENALTY_EXAMPLE', noShowExample(percent)) : '';
  });
  protected readonly maxExample = computed(() => {
    const d = this.draft();
    const max = d ? maxDiscountExample(d.pointsDiscountLimit, d.pointsDiscountLimitValue) : null;
    return max === null ? '' : this.t('SETTINGS.MAX_EXAMPLE', { total: EXAMPLE_BOOKING_TOTAL, max });
  });
  /** What the app will say about points. */
  protected readonly customerSentence = computed(() => {
    const d = this.draft();
    if (!d?.pointsEnabled || !(d.pointsEarnAmount > 0) || !(d.pointsValuePerTen > 0)) return '';
    const params = { earn: d.pointsEarnAmount, value: d.pointsValuePerTen, limit: d.pointsDiscountLimitValue };
    if (d.pointsDiscountLimit === PointsDiscountLimit.None) return this.t('SETTINGS.SENTENCE_NONE', params);
    if (!((d.pointsDiscountLimitValue ?? 0) > 0)) return '';
    return this.t(d.pointsDiscountLimit === PointsDiscountLimit.Percent ? 'SETTINGS.SENTENCE_PERCENT' : 'SETTINGS.SENTENCE_FIXED', params);
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    this.service.get().subscribe({
      next: ({ data }) => {
        this.saved.set(data);
        this.draft.set(structuredClone(data));
      },
      error: () => this.failed.set(true),
    });
    this.service.policies().subscribe({
      next: ({ data }) => {
        this.savedPolicies.set(data);
        this.policies.set({ ...data! });
      },
      error: () => this.failed.set(true),
    });
  }

  protected set<K extends keyof SettingsData>(key: K, value: SettingsData[K]): void {
    this.draft.update((draft) => ({ ...draft!, [key]: value }));
  }

  /** An emptied box is not zero. */
  protected number(key: keyof SettingsData, value: string): void {
    this.set(key, (value === '' ? NaN : Number(value)) as never);
  }

  protected setPolicy(key: keyof Policies, value: string): void {
    this.policies.update((policies) => ({ ...policies!, [key]: value }));
  }

  protected rename(index: number, key: 'nameAr' | 'nameEn', value: string): void {
    this.set('cancelReasons', this.draft()!.cancelReasons.map((reason, i) => (i === index ? { ...reason, [key]: value } : reason)));
  }

  protected addReason(): void {
    this.set('cancelReasons', [...this.draft()!.cancelReasons, { id: null, nameAr: '', nameEn: '' }]);
  }

  protected moveReason(index: number, step: -1 | 1): void {
    const reasons = [...this.draft()!.cancelReasons];
    [reasons[index], reasons[index + step]] = [reasons[index + step], reasons[index]];
    this.set('cancelReasons', reasons);
  }

  canLeave(): boolean | Promise<boolean> {
    return !this.unsaved() || this.feedback.confirm(this.t('SETTINGS.LEAVE_TITLE'), this.t('SETTINGS.LEAVE_TEXT'), 'SETTINGS.LEAVE', 'SETTINGS.STAY');
  }

  protected warn(event: BeforeUnloadEvent): void {
    if (this.unsaved()) event.preventDefault();
  }

  protected removeReason(index: number): void {
    this.set('cancelReasons', this.draft()!.cancelReasons.filter((_, i) => i !== index));
  }

  protected error(field: string): string {
    const problem = this.submitted() ? this.problems()[field] : undefined;
    return problem ? this.t(`SETTINGS.ERRORS.${problem.key}`, problem.params) : '';
  }

  protected discard(): void {
    this.submitted.set(false);
    if (this.tab() === 'general') this.draft.set(structuredClone(this.saved()));
    else this.policies.set({ ...this.savedPolicies()! });
  }

  protected save(): void {
    if (this.tab() === 'policies') {
      const policies = this.policies()!;
      this.service.savePolicies(policies).subscribe((ok) => ok && this.savedPolicies.set({ ...policies }));
      return;
    }
    this.submitted.set(true);
    if (Object.keys(this.problems()).length) return;
    this.service.save(this.draft()!).subscribe((ok) => ok && this.load());
  }
}
