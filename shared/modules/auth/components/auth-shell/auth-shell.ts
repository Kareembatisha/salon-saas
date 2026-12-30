import { ChangeDetectionStrategy, Component, DestroyRef, booleanAttribute, computed, effect, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { BRAND } from '@shared/brand/brand';
import { LanguageService } from '@shared/core/i18n/language.service';
import { ThemeService } from '@shared/core/theme/theme.service';
import { switchMap } from 'rxjs';

/** The frame of every signed-out page: the brand beside the form, above it on phones. */
@Component({
  selector: 'app-auth-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  host: { '[class.hero]': 'hero()' },
  templateUrl: './auth-shell.html',
  styleUrl: './auth-shell.scss',
})
export class AuthShell {
  /** The page's own title key, shown in the browser tab. */
  readonly heading = input.required<string>();
  /** A connection or server failure, shown above the form. */
  readonly notice = input('');
  /** Phones: the large brand, for the page people arrive on. */
  readonly hero = input(false, { transform: booleanAttribute });

  protected readonly languages = inject(LanguageService);
  protected readonly themes = inject(ThemeService);
  protected readonly year = new Date().getFullYear();
  protected readonly brand = BRAND;
  protected readonly name = computed(() => BRAND.name[this.languages.language()]);
  protected readonly tagline = computed(() => BRAND.tagline[this.languages.language()]);

  constructor() {
    const title = inject(Title);
    const translate = inject(TranslateService);
    const heading = toSignal(toObservable(this.heading).pipe(switchMap((key) => translate.stream(key))));
    effect(() => {
      const text = heading();
      if (text) title.setTitle(`${text} · ${this.name()}`);
    });
    inject(DestroyRef).onDestroy(() => title.setTitle(this.name()));
  }

  protected toggleLanguage(): void {
    this.languages.use(this.languages.language() === 'ar' ? 'en' : 'ar');
  }
}
