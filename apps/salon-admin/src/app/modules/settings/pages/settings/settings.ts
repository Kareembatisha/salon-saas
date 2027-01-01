import { noShowExample } from '../../utils/settings-examples';
import { LoadError } from '@shared/components/load-error/load-error';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SelectField } from '@shared/components/select-field/select-field';
import { TextField } from '@shared/components/text-field/text-field';
import { HasUnsavedChanges } from '@shared/core/guards/unsaved-changes.guard';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { translations } from '@shared/core/i18n/translations';
import { BOOKING_WINDOW_DAYS, SettingsData } from '../../model/settings.model';
import { SettingsService } from '../../service/settings.service';
import { validateSettings } from '../../utils/settings-validation';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, ButtonModule, ToggleSwitchModule, PageHeader, SelectField, TextField, HasPermission, LoadError],
  host: { '(window:beforeunload)': 'warn($event)' },
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements HasUnsavedChanges {
  private readonly feedback = inject(FeedbackService);
  protected readonly service = inject(SettingsService);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.Setting;
  protected readonly failed = signal(false);
  protected readonly submitted = signal(false);

  private readonly saved = signal<SettingsData | null>(null);
  protected readonly draft = signal<SettingsData | null>(null);
  protected readonly dirty = computed(() => JSON.stringify(this.draft()) !== JSON.stringify(this.saved()));
  private readonly problems = computed(() => (this.draft() ? validateSettings(this.draft()!) : {}));

  protected readonly windows = computed(() => BOOKING_WINDOW_DAYS.map((value) => ({ value, label: this.t('SETTINGS.DAYS', { count: value }) })));
  protected readonly penaltyExample = computed(() => {
    const percent = this.draft()?.noShowFeePercent ?? NaN;
    return percent >= 0 && percent <= 100 ? this.t('SETTINGS.PENALTY_EXAMPLE', noShowExample(percent)) : '';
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
  }

  protected set<K extends keyof SettingsData>(key: K, value: SettingsData[K]): void {
    this.draft.update((draft) => ({ ...draft!, [key]: value }));
  }

  /** An emptied box is not zero. */
  protected number(key: keyof SettingsData, value: string): void {
    this.set(key, (value === '' ? NaN : Number(value)) as never);
  }

  canLeave(): boolean | Promise<boolean> {
    return !this.dirty() || this.feedback.confirm(this.t('SETTINGS.LEAVE_TITLE'), this.t('SETTINGS.LEAVE_TEXT'), 'SETTINGS.LEAVE', 'SETTINGS.STAY');
  }

  protected warn(event: BeforeUnloadEvent): void {
    if (this.dirty()) event.preventDefault();
  }

  protected error(field: string): string {
    const problem = this.submitted() ? this.problems()[field] : undefined;
    return problem ? this.t(`SETTINGS.ERRORS.${problem.key}`, problem.params) : '';
  }

  protected discard(): void {
    this.submitted.set(false);
    this.draft.set(structuredClone(this.saved()));
  }

  protected save(): void {
    this.submitted.set(true);
    if (Object.keys(this.problems()).length) return;
    this.service.save(this.draft()!).subscribe((ok) => ok && this.load());
  }
}
