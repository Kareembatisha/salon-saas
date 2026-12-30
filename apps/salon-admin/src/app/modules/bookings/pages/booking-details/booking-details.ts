import { NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { PageState } from '@shared/components/page-state/page-state';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked, viewChild, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { Menu, MenuModule } from 'primeng/menu';
import { SkeletonModule } from 'primeng/skeleton';
import { Subscription } from 'rxjs';
import { Breadcrumb, Crumb } from '@shared/components/breadcrumb/breadcrumb';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { StatusBadge, StatusTone } from '@shared/components/status-badge/status-badge';
import { TextareaField } from '@shared/components/textarea-field/textarea-field';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { cairoToday } from '@shared/utils/date';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { CardRefundsService } from '../../../card-refunds/service/card-refunds.service';
import { BARBER_REPOSITORY } from '../../../barbers/repository/barber.repository';
import { PaymentReceipt } from '../../components/payment-receipt/payment-receipt';
import { BookingDetails as Booking, BookingSource, BookingStatus, CANCEL_REASON_MAX, CardPaymentStatus, PaymentMethod } from '../../model/booking.model';
import { BookingsService } from '../../service/bookings.service';
import { statusKey, statusTone } from '../../utils/booking-status';
import { bookingSteps } from '../../utils/booking-steps';
import { bookingDay, bookingEnd } from '../../utils/booking-time';

type Panel = 'cancel' | 'barber' | 'receipt' | null;

const CARD_TONES: Record<CardPaymentStatus, StatusTone> = {
  [CardPaymentStatus.Paid]: 'success',
  [CardPaymentStatus.Refunded]: 'neutral',
  [CardPaymentStatus.RefundFailed]: 'danger',
};

@Component({
  selector: 'app-booking-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, NgTemplateOutlet, RouterLink, TranslatePipe, ButtonModule, MenuModule, SkeletonModule, SidePanel, StatusBadge, TextareaField, HasPermission, Breadcrumb, Skeleton, PageState, PaymentReceipt],
  templateUrl: './booking-details.html',
  styleUrl: './booking-details.scss',
})
export class BookingDetails {
  private readonly service = inject(BookingsService);
  private readonly barberRepository = inject(BARBER_REPOSITORY);
  private readonly feedback = inject(FeedbackService);
  private readonly refunds = inject(CardRefundsService);
  private readonly t = translations();
  private request?: Subscription;

  readonly id = input.required<string>();
  /** The list that opened the page, when it is not the bookings; from the route. */
  readonly from = input<string>();
  /** Set when the booking was opened from a customer's page. */
  readonly customerId = input<string>();

  protected readonly can = PERMISSIONS.Booking;
  protected readonly when = dateLabels();
  protected readonly name = localizedName();
  protected readonly tone = statusTone;
  protected readonly label = statusKey;
  protected readonly cardTones = CARD_TONES;
  protected readonly Status = BookingStatus;
  protected readonly CardStatus = CardPaymentStatus;
  protected readonly Method = PaymentMethod;
  protected readonly Source = BookingSource;
  protected readonly reasonMax = CANCEL_REASON_MAX;
  /** How much of a long bill is shown before it is asked for. */
  protected readonly shownLines = 4;
  /** Closed again for every booking that is opened. */
  protected readonly expanded = linkedSignal({ source: () => this.id(), computation: () => false });
  protected readonly booking = signal<Booking | null>(null);
  /** Why there is nothing to show: the booking does not exist, or it could not be read. */
  protected readonly failed = signal<'missing' | 'error' | null>(null);
  protected readonly panel = signal<Panel>(null);
  /** Null until they have arrived, so «no barbers» is not said while loading. */
  protected readonly barbers = signal<{ id: number; fullName: string }[] | null>(null);
  protected readonly chosen = signal<number | null>(null);
  protected readonly reason = signal('');
  protected readonly busy = this.service.busy;
  private readonly menu = viewChild<Menu>('menu');

  /** Money to take, or taken, at the salon. A visit that never happened and was not paid has none. */
  protected readonly salonPayment = computed(() => {
    const booking = this.booking();
    if (booking?.payment.method !== PaymentMethod.Salon) return null;
    const neverHappened = booking.status === BookingStatus.Cancelled || booking.status === BookingStatus.NoShow;
    return booking.payment.isPaid || !neverHappened ? booking.payment : null;
  });

  protected readonly more = computed<MenuItem[]>(() => [{ label: this.t('BOOKINGS.CANCEL'), styleClass: 'is-danger', command: () => this.openCancel() }]);

  protected readonly steps = computed(() => {
    const booking = this.booking();
    return booking ? bookingSteps(booking.status, booking.isInProgress) : [];
  });

  /** «Bookings › Booking #1042»; the second part waits for the booking. */
  protected readonly crumbs = computed<Crumb[]>(() => {
    const from = this.from();
    const list =
      from === 'card-refunds' ? { label: this.t('REFUNDS.TITLE'), link: '/card-refunds' }
      : from === 'reviews' ? { label: this.t('REVIEWS.TITLE'), link: '/reviews' }
      : from === 'customers' ? { label: this.t('CUSTOMERS.TITLE'), link: '/customers' }
      : { label: this.t('BOOKINGS.TITLE'), link: '/bookings' };
    const booking = this.booking();
    if (!booking) return [list];
    const id = this.customerId();
    const base = from === 'reviews' ? '/reviews/customers' : '/customers';
    const customer = id ? [{ label: booking.customer.fullName, link: `${base}/${id}` }] : [];
    // The number is isolated, or Arabic words before it push the # to the wrong side.
    return [list, ...customer, { label: `${this.t('BOOKINGS.BOOKING')} \u2068#${booking.bookingNumber}\u2069` }];
  });

  /** «Today · 04:00 – 04:45». */
  protected readonly appointment = computed(() => {
    const booking = this.booking();
    if (!booking) return '';
    const today = this.t('BOOKINGS.TAB_1');
    const day = bookingDay(booking.startAt) === cairoToday() ? today : this.when.long(booking.startAt);
    return `${day} · ${this.when.time(booking.startAt)} – ${this.when.time(bookingEnd(booking.startAt, booking.durationMinutes))}`;
  });

  constructor() {
    effect(() => {
      this.id();
      untracked(() => {
        // Another booking: nothing of the last one may stay on screen.
        this.booking.set(null);
        this.panel.set(null);
        this.load();
      });
    });
    const title = inject(Title);
    effect(() => {
      const booking = this.booking();
      title.setTitle(booking ? `${this.t('BOOKINGS.BOOKING')} #${booking.bookingNumber}` : this.t('BOOKINGS.TITLE'));
    });
  }

  protected load(): void {
    this.failed.set(null);
    this.request?.unsubscribe();
    this.request = this.service.byId(Number(this.id())).subscribe({
      next: ({ data }) => this.booking.set(data),
      error: (error: HttpErrorResponse) => {
        if (!this.booking()) this.failed.set(error.status === 404 ? 'missing' : 'error');
      },
    });
  }

  protected toggleMore(event: Event): void {
    this.menu()?.toggle(event);
  }

  protected async start(): Promise<void> {
    const { bookingNumber, customer } = this.booking()!;
    const params = { number: bookingNumber, name: customer.fullName };
    if (await this.feedback.confirm(this.t('BOOKINGS.START_TITLE'), this.t('BOOKINGS.START_BODY', params))) this.done(this.service.start(Number(this.id())));
  }

  protected async complete(): Promise<void> {
    const { bookingNumber, customer } = this.booking()!;
    const params = { number: bookingNumber, name: customer.fullName };
    if (await this.feedback.confirm(this.t('BOOKINGS.END_TITLE'), this.t('BOOKINGS.END_BODY', params))) this.done(this.service.complete(Number(this.id())));
  }

  protected async noShow(): Promise<void> {
    const { bookingNumber, customer } = this.booking()!;
    const params = { number: bookingNumber, name: customer.fullName };
    if (await this.feedback.confirm(this.t('BOOKINGS.NO_SHOW_TITLE'), this.t('BOOKINGS.NO_SHOW_BODY', params))) this.done(this.service.noShow(Number(this.id())));
  }

  protected openCancel(): void {
    this.reason.set('');
    this.panel.set('cancel');
  }

  protected cancel(): void {
    const reason = this.reason().trim();
    if (reason) this.done(this.service.cancel(Number(this.id()), reason));
  }

  protected chooseBarber(): void {
    const booking = this.booking()!;
    this.chosen.set(null);
    this.barbers.set(null);
    this.panel.set('barber');
    this.barberRepository
      .list({ pageNumber: 1, pageSize: 100, branchId: booking.branch.id, isActive: true })
      .subscribe(({ data }) => this.barbers.set((data ?? []).filter((barber) => barber.id !== booking.barber.id)));
  }

  protected reassign(): void {
    const barberId = this.chosen();
    if (barberId !== null) this.done(this.service.reassign(Number(this.id()), barberId));
  }

  protected async retryRefund(paymentId: number): Promise<void> {
    if (await this.feedback.confirm(this.t('BOOKINGS.RETRY_REFUND'), this.t('BOOKINGS.RETRY_REFUND_HINT'))) {
      this.done(this.refunds.retry(paymentId));
    }
  }

  protected async markRefunded(paymentId: number): Promise<void> {
    if (await this.feedback.confirm(this.t('BOOKINGS.MARK_REFUNDED'), this.t('BOOKINGS.MARK_REFUNDED_HINT'))) {
      this.done(this.refunds.markRefunded(paymentId));
    }
  }

  protected async setPayment(isPaid: boolean): Promise<void> {
    const { bookingNumber, customer, payment } = this.booking()!;
    const params = { number: bookingNumber, name: customer.fullName, amount: payment.totalPrice };
    const confirmed = isPaid
      ? await this.feedback.confirm(this.t('BOOKINGS.PAY_TITLE', params), this.t('BOOKINGS.PAY_BODY', params), 'BOOKINGS.PAY', 'BOOKINGS.BACK_SHORT')
      : await this.feedback.confirm(this.t('BOOKINGS.UNDO_PAY_TITLE', params), this.t('BOOKINGS.UNDO_PAY_BODY', params), 'BOOKINGS.UNDO_PAY_CONFIRM', 'BOOKINGS.BACK_SHORT', true);
    if (confirmed) this.done(this.service.setPayment(Number(this.id()), isPaid));
  }

  private done(request: ReturnType<BookingsService['start']>): void {
    request.subscribe((result) => {
      if (result) this.panel.set(null);
      // Read again either way: a refusal usually means the booking has moved on.
      this.load();
    });
  }
}
