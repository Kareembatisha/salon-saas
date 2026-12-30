import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PopoverModule } from 'primeng/popover';
import { filter, map } from 'rxjs';
import { LanguageService } from '@shared/core/i18n/language.service';
import { BranchStore } from '../../shared/branch/branch.store';

/** From this many branches the list gets a search box. */
const SEARCH_FROM = 7;

@Component({
  selector: 'app-branch-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, PopoverModule],
  templateUrl: './branch-switcher.html',
  styleUrl: './branch-switcher.scss',
})
export class BranchSwitcher {
  private readonly store = inject(BranchStore);
  protected readonly languages = inject(LanguageService);
  protected readonly branches = this.store.branches;
  protected readonly selected = this.store.selected;
  protected readonly oneOnly = this.store.oneOnly;

  private readonly router = inject(Router);
  /** True on pages the branch does not change. */
  protected readonly salonWide = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.isSalonWide()),
    ),
    { initialValue: this.isSalonWide() },
  );

  protected readonly search = signal('');
  protected readonly searchable = computed(() => this.branches().length >= SEARCH_FROM);
  protected readonly shown = computed(() => {
    const term = this.search().trim().toLowerCase();
    return term
      ? this.branches().filter(({ name }) => `${name.ar} ${name.en}`.toLowerCase().includes(term))
      : this.branches();
  });

  private isSalonWide(): boolean {
    let route: ActivatedRouteSnapshot | null = this.router.routerState.snapshot.root;
    while (route?.firstChild) route = route.firstChild;
    return route?.data['salonWide'] === true;
  }

  protected select(id: number | null): void {
    this.store.select(id);
  }
}
