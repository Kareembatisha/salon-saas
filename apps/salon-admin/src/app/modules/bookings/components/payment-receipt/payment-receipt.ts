import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { SessionStore } from '@shared/core/session/session.store';
import { BookingDetails } from '../../model/booking.model';

/** Enough repeats to cover the longest receipt. */
const MARKS = Array.from({ length: 24 }, (_, index) => index);

/** Proof of money taken at the salon. The booking number is what proves it; the mark only hinders copying. */
@Component({
  selector: 'app-payment-receipt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  templateUrl: './payment-receipt.html',
  styleUrl: './payment-receipt.scss',
})
export class PaymentReceipt {
  readonly booking = input.required<BookingDetails>();

  private readonly session = inject(SessionStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly when = dateLabels();
  protected readonly name = localizedName();
  protected readonly marks = MARKS;
  protected readonly salon = computed(() => {
    const workspace = this.session.session()?.workspace.name;
    return workspace ? this.name({ nameAr: workspace.ar, nameEn: workspace.en }) : '';
  });

  /** Prints a copy set directly on the page, so nothing around it comes along. */
  print(): void {
    const copy = this.host.nativeElement.cloneNode(true) as HTMLElement;
    copy.classList.add('sp-print');
    document.body.append(copy);
    addEventListener('afterprint', () => copy.remove(), { once: true });
    window.print();
  }
}
