import { LanguageService } from '@shared/core/i18n/language.service';
import { LoadError } from '@shared/components/load-error/load-error';
import { translations } from '@shared/core/i18n/translations';
import { contactPreview } from '../../utils/contact-preview';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PageHeader } from '@shared/components/page-header/page-header';
import { TextField } from '@shared/components/text-field/text-field';
import { SOCIAL_FIELDS } from '../../model/support.model';
import { SupportContactService } from '../../service/support-contact.service';
import { CONTACT_FIELDS, ContactDraft, ContactKey, contactError, toDraft, toSupportInfo } from '../../utils/support-info';

@Component({
  selector: 'app-support-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe, ButtonModule, PageHeader, TextField, LoadError],
  templateUrl: './support-contact.html',
})
export class SupportContact {
  private readonly feedback = inject(FeedbackService);
  protected readonly service = inject(SupportContactService);

  protected readonly groups: { title: string; keys: readonly ContactKey[] }[] = [
    { title: 'SUPPORT.METHODS', keys: ['phone', 'whatsapp', 'email'] },
    { title: 'SUPPORT.ADDRESS', keys: ['addressAr', 'addressEn', 'mapUrl'] },
    { title: 'SUPPORT.SOCIAL', keys: SOCIAL_FIELDS },
  ];
  private saved: ContactDraft | null = null;
  protected readonly draft = signal<ContactDraft | null>(null);
  protected readonly failed = signal(false);
  private readonly submitted = signal(false);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.failed.set(false);
    this.service.info().subscribe({
      next: ({ data }) => {
        this.saved = toDraft(data!);
        this.draft.set({ ...this.saved });
      },
      error: () => this.failed.set(true),
    });
  }

  protected set(key: ContactKey, value: string): void {
    this.draft.update((draft) => ({ ...draft!, [key]: value }));
  }

  protected error(key: ContactKey): string {
    const problem = this.submitted() ? contactError(key, this.draft()![key]) : null;
    return problem ? this.t(`SUPPORT.ERRORS.${problem.key}`, problem) : '';
  }

  protected discard(): void {
    this.submitted.set(false);
    this.draft.set({ ...this.saved! });
  }

  protected save(): void {
    const draft = this.draft()!;
    this.submitted.set(true);
    if ([...CONTACT_FIELDS, ...SOCIAL_FIELDS].some((key) => contactError(key, draft[key]))) return;
    this.service.updateInfo(toSupportInfo(draft)).subscribe((result) => result && (this.saved = { ...draft }));
  }

  private readonly t = translations();
  private readonly languages = inject(LanguageService);
  protected readonly preview = computed(() => {
    const draft = this.draft();
    return draft ? contactPreview(draft, this.languages.language()) : null;
  });

  protected fieldNames(keys: string[]): string {
    return keys.map((key) => this.t('SUPPORT.FIELD_' + key)).join('، ');
  }

  protected socialNames(keys: string[]): string {
    return keys.map((key) => this.t('SUPPORT.FIELD_' + key)).join(' · ');
  }

  canLeave(): boolean | Promise<boolean> {
    return this.feedback.confirmLeave(JSON.stringify(this.draft()) !== JSON.stringify(this.saved ?? this.draft()));
  }
}
