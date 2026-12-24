import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PopoverModule } from 'primeng/popover';
import { LanguageService } from '@shared/core/i18n/language.service';
import { BranchStore } from '../../shared/branch/branch.store';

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

  protected select(id: string | null): void {
    this.store.select(id);
  }
}
