import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '@shared/core/i18n/language.service';
import { SessionStore } from '@shared/core/session/session.store';
import { AuthService } from '../../modules/auth/service/auth.service';

/** Who is signed in, at the foot of the sidebar: the profile page and the way out. */
@Component({
  selector: 'app-sidebar-account',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './sidebar-account.html',
  styleUrl: './sidebar-account.scss',
  host: { '[class.is-collapsed]': 'collapsed()' },
})
export class SidebarAccount {
  readonly collapsed = input(false);

  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly store = inject(SessionStore);
  protected readonly languages = inject(LanguageService);
  protected readonly session = this.store.session;

  protected readonly initials = computed(() =>
    (this.session()?.user.name[this.languages.language()] ?? '')
      .split(' ')
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join(''),
  );

  protected logout(): void {
    this.auth.logout().subscribe(() => void this.router.navigateByUrl('/login'));
  }
}
