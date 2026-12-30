import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { localizedName } from '@shared/core/i18n/localized-name';
import { BookingItemType, BookingOptions } from '../../model/booking.model';
import { Choice, blocked, choicesOf } from '../../utils/booking-draft';

/** How many show before «show the rest»: three rows of three. */
const FIRST = 9;
const TABS = [
  { type: BookingItemType.Service, label: 'BOOKINGS.NEW_SERVICES' },
  { type: BookingItemType.Package, label: 'BOOKINGS.NEW_PACKAGES' },
  { type: BookingItemType.Offer, label: 'BOOKINGS.NEW_OFFERS' },
];

/** Step 1: tick services, packages or an offer; what is picked stays above the search. */
@Component({
  selector: 'app-item-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './item-picker.html',
  styleUrl: './item-picker.scss',
})
export class ItemPicker {
  readonly options = input.required<BookingOptions>();
  readonly picked = input.required<Choice[]>();
  readonly toggled = output<Choice>();

  protected readonly name = localizedName();
  protected readonly tabs = TABS;
  protected readonly tab = signal(BookingItemType.Service);
  protected readonly term = signal('');
  protected readonly expanded = signal(false);
  protected readonly choices = computed(() => choicesOf(this.options()));
  protected readonly found = computed(() => {
    const needle = this.term().trim().toLowerCase();
    return this.choices()[this.tab()].filter(({ nameAr, nameEn }) => !needle || nameAr.includes(needle) || nameEn.toLowerCase().includes(needle));
  });
  protected readonly shown = computed(() => (this.expanded() || this.term() ? this.found() : this.found().slice(0, FIRST)));
  protected readonly keys = computed(() => new Set(this.picked().map(({ key }) => key)));

  protected why(choice: Choice) {
    return blocked(choice, this.picked());
  }

  protected pick(tab: BookingItemType): void {
    this.tab.set(tab);
    this.term.set('');
    this.expanded.set(false);
  }
}
