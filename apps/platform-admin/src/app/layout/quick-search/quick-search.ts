import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SalonSearch } from '../../modules/salons/service/salon-search.service';

/** Finds a salon from any page: Enter opens the salons list with the term applied. */
@Component({
  selector: 'app-quick-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `
    <form role="search" (submit)="search($event)">
      <i class="pi pi-search" aria-hidden="true"></i>
      <input
        type="search"
        [attr.aria-label]="'SHELL.SEARCH' | translate"
        [placeholder]="'SHELL.SEARCH' | translate"
        [value]="term()"
        (input)="term.set($any($event.target).value)"
      />
    </form>
  `,
  styleUrl: './quick-search.scss',
})
export class QuickSearch {
  private readonly router = inject(Router);
  private readonly salons = inject(SalonSearch);
  protected readonly term = signal('');

  protected search(event: Event): void {
    event.preventDefault();
    const term = this.term().trim();
    if (!term) return;
    this.salons.ask(term);
    this.term.set('');
    void this.router.navigateByUrl('/salons');
  }
}
