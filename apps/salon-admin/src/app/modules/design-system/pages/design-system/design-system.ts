import { ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { map } from 'rxjs';
import { BarChart } from '@shared/components/bar-chart/bar-chart';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { DateField } from '@shared/components/date-field/date-field';
import { ImageUpload } from '@shared/components/image-upload/image-upload';
import { SelectField } from '@shared/components/select-field/select-field';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { State } from '@shared/components/state/state';
import { StatusBadge, StatusTone } from '@shared/components/status-badge/status-badge';
import { TextField } from '@shared/components/text-field/text-field';
import { TextareaField } from '@shared/components/textarea-field/textarea-field';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { Field } from '@shared/components/field/field';
import { PhoneField } from '@shared/components/phone-field/phone-field';
import { PriceField } from '@shared/components/price-field/price-field';
import { LanguageService } from '@shared/core/i18n/language.service';
import { ThemeService } from '@shared/core/theme/theme.service';

type Status = 'CONFIRMED' | 'PENDING' | 'CANCELLED';

interface DemoRow {
  name: string;
  time: string;
  status: Status;
}

/** Living reference for the design system. Routed in development only. */
@Component({
  selector: 'app-design-system',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    ButtonModule,
    CheckboxModule,
    RadioButtonModule,
    SkeletonModule,
    TableModule,
    ToggleSwitchModule,
    BarChart,
    StatCard,
    DateField,
    Field,
    ImageUpload,
    PhoneField,
    PriceField,
    SelectField,
    SidePanel,
    State,
    StatusBadge,
    TextField,
    TextareaField,
  ],
  templateUrl: './design-system.html',
  styleUrl: './design-system.scss',
})
export class DesignSystem {
  private readonly document = inject(DOCUMENT);
  protected readonly languages = inject(LanguageService);
  protected readonly themes = inject(ThemeService);

  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);

  protected readonly payments = ['cash', 'card'];
  protected readonly bars = [3, 5, 8, 6, 9, 4, 2].map((value, i) => ({ label: `${10 + i}:00`, value, muted: i > 4 }));
  private readonly tones: Record<Status, StatusTone> = {
    CONFIRMED: 'success',
    PENDING: 'warning',
    CANCELLED: 'danger',
  };
  protected readonly extra = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    barber: new FormControl<string | null>(null),
    day: new FormControl<Date | null>(null),
    time: new FormControl<Date | null>(null),
    notes: new FormControl('', { nonNullable: true }),
    photo: new FormControl<File | null>(null),
    active: new FormControl(true, { nonNullable: true }),
    reminder: new FormControl(false, { nonNullable: true }),
    payment: new FormControl('cash', { nonNullable: true }),
  });
  protected readonly barbers = computed(() => {
    const names =
      this.languages.language() === 'ar'
        ? ['كريم', 'محمود', 'يوسف', 'عمر', 'حسن', 'مصطفى']
        : ['Karim', 'Mahmoud', 'Youssef', 'Omar', 'Hassan', 'Mostafa'];
    return names.map((label, index) => ({ value: String(index), label }));
  });

  private readonly data = signal<DemoRow[]>([
    { name: 'أحمد علي', time: '10:00', status: 'CONFIRMED' },
    { name: 'منى سامح', time: '10:30', status: 'PENDING' },
    { name: 'محمد طارق', time: '11:00', status: 'CANCELLED' },
    { name: 'سارة عادل', time: '11:30', status: 'CONFIRMED' },
    { name: 'خالد نبيل', time: '12:00', status: 'PENDING' },
  ]);
  protected readonly query = new FormControl('', { nonNullable: true });
  private readonly term = toSignal(this.query.valueChanges, { initialValue: '' });
  protected readonly rows = computed(() => {
    const term = this.term().trim();
    return this.data().filter((row) => row.name.includes(term));
  });

  protected readonly panelOpen = signal(false);
  protected readonly panelName = new FormControl('', { nonNullable: true });

  protected tone(status: Status): StatusTone {
    return this.tones[status];
  }

  protected toast(kind: 'success' | 'error', key: string): void {
    this.feedback[kind](this.translate.instant(key));
  }

  protected async remove(row: DemoRow): Promise<void> {
    if (!(await this.feedback.confirmDelete(row.name))) return;
    this.data.update((rows) => rows.filter((other) => other !== row));
    this.feedback.success(this.translate.instant('DS.DELETED'));
  }

  protected savePanel(): void {
    this.panelOpen.set(false);
    this.feedback.success(this.translate.instant('DS.SAVED'));
  }

  protected readonly colors = [
    'bg', 'surface', 'fill', 'border', 'border-control', 'text', 'text-muted',
    'primary', 'primary-soft', 'success-bg', 'warning-bg', 'danger-bg',
  ];
  protected readonly typeScale = ['xs', 'sm', 'base', 'lg', 'xl'];
  protected readonly spaces = [1, 2, 3, 4, 5, 6, 8, 10, 12];

  protected readonly form = new FormGroup({
    phone: new FormControl('', { nonNullable: true, validators: Validators.required }),
    price: new FormControl<number | null>(150),
  });
  protected readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => JSON.stringify(this.form.getRawValue()))),
    { initialValue: JSON.stringify(this.form.getRawValue()) },
  );
  protected readonly lockedPrice = new FormControl({ value: 90, disabled: true });

  protected toggleLanguage(): void {
    this.languages.use(this.languages.language() === 'ar' ? 'en' : 'ar');
  }

  protected toggleDirection(): void {
    const root = this.document.documentElement;
    root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl';
  }

  /** Errors appear once the field has been left, not while it is first being typed. */
  protected showPhoneError(): boolean {
    const phone = this.form.controls.phone;
    return phone.touched && phone.invalid;
  }
}
