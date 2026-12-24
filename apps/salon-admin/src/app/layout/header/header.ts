import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PopoverModule } from 'primeng/popover';
import { LanguageService } from '@shared/core/i18n/language.service';
import { ThemeService } from '@shared/core/theme/theme.service';
import { SessionStore } from '../../shared/session/session.store';
import { AccentPicker } from '../accent-picker/accent-picker';
import { BranchSwitcher } from '../branch-switcher/branch-switcher';
import { LayoutState } from '../layout.state';

/** Top bar: menu button on phones, branch, language, theme and profile. */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AccentPicker, BranchSwitcher, RouterLink, TranslatePipe, PopoverModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly router = inject(Router);
  private readonly store = inject(SessionStore);
  protected readonly layout = inject(LayoutState);
  protected readonly languages = inject(LanguageService);
  protected readonly themes = inject(ThemeService);

  private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');
  protected readonly session = this.store.session;

  /** First letters of the first two words: a lone Arabic alef reads like the digit 1. */
  protected readonly initials = computed(() =>
    (this.session()?.user.name[this.languages.language()] ?? '')
      .split(' ')
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join(' '),
  );

  focusMenuButton(): void {
    this.menuButton()?.nativeElement.focus();
  }

  protected toggleLanguage(): void {
    this.languages.use(this.languages.language() === 'ar' ? 'en' : 'ar');
  }

  protected logout(): void {
    this.store.end();
    void this.router.navigateByUrl('/login');
  }
}
