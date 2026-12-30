import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PopoverModule } from 'primeng/popover';
import { AccentPicker } from '@shared/components/accent-picker/accent-picker';
import { LanguageService } from '@shared/core/i18n/language.service';
import { ACCENT_CHOICE } from '@shared/core/theme/accent.service';
import { ThemeService } from '@shared/core/theme/theme.service';
import { SessionStore } from '@shared/core/session/session.store';
import { AuthService } from '../../modules/auth/service/auth.service';
import { LayoutState } from '../layout.state';
import { SHELL_NAV } from '../shell';

/**
 * Top bar: menu button on phones, language, theme, colour and profile. An app adds
 * its own controls at the start (`shellStart`) and beside them (`shellActions`).
 */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AccentPicker, RouterLink, TranslatePipe, PopoverModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly router = inject(Router);
  private readonly store = inject(SessionStore);
  private readonly auth = inject(AuthService);
  protected readonly layout = inject(LayoutState);
  protected readonly languages = inject(LanguageService);
  protected readonly themes = inject(ThemeService);
  protected readonly accentChoice = inject(ACCENT_CHOICE);

  private readonly sidebarAccount = !!inject(SHELL_NAV, { optional: true })?.sidebarAccount;
  protected readonly showProfile = computed(() => !this.sidebarAccount || this.layout.isMobile());

  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');
  protected readonly session = this.store.session;

  /** First letters of the first two words: a lone Arabic alef reads like the digit 1. */
  protected readonly initials = computed(() =>
    (this.session()?.user.name[this.languages.language()] ?? '')
      .split(' ')
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join(''),
  );

  focusMenuButton(): void {
    this.menuButton()?.nativeElement.focus();
  }

  protected toggleLanguage(): void {
    this.languages.use(this.languages.language() === 'ar' ? 'en' : 'ar');
  }

  protected logout(): void {
    this.auth.logout().subscribe(() => void this.router.navigateByUrl('/login'));
  }
}
