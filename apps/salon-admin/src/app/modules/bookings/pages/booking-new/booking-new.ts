import { NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, linkedSignal, signal, untracked, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { Menu, MenuModule } from 'primeng/menu';
import { Subscription, firstValueFrom } from 'rxjs';
import { LoadError } from '@shared/components/load-error/load-error';
import { Crumb, PageHeader } from '@shared/components/page-header/page-header';
import { PhoneField } from '@shared/components/phone-field/phone-field';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { TextField } from '@shared/components/text-field/text-field';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasUnsavedChanges } from '@shared/core/guards/unsaved-changes.guard';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { isEgyptianMobile, toLocalMobile } from '@shared/utils/egypt-phone';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { BarberPicker } from '../../components/barber-picker/barber-picker';
import { ItemPicker } from '../../components/item-picker/item-picker';
import { PaymentReceipt } from '../../components/payment-receipt/payment-receipt';
import { SlotPicker } from '../../components/slot-picker/slot-picker';
import { BookingBarbers, BookingDetails, BookingOptions, BookingSlots, BookingSource, CUSTOMER_NAME_MAX, CreatedBooking, NewBooking } from '../../model/booking.model';
import { BookingsService } from '../../service/bookings.service';
import { Choice, choicesOf, totalOf } from '../../utils/booking-draft';
import { salonInstant } from '../../utils/booking-time';

type Step = 1 | 2 | 3 | 4;
/** What went wrong on confirming: the time was taken, or nobody knows whether it was saved. */
type Problem = 'taken' | 'unsure' | null;

const STEPS: { step: Step; label: string }[] = [
  { step: 1, label: 'BOOKINGS.NEW_STEP_1' },
  { step: 2, label: 'BOOKINGS.NEW_STEP_2' },
  { step: 3, label: 'BOOKINGS.NEW_STEP_3' },
  { step: 4, label: 'BOOKINGS.NEW_STEP_4' },
];

/** A booking for someone standing in the shop or on the phone, one question at a time. */
@Component({
  selector: 'app-booking-new',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, NgTemplateOutlet, RouterLink, TranslatePipe, ButtonModule, MenuModule, PageHeader, LoadError, Skeleton, TextField, PhoneField, ItemPicker, SlotPicker, BarberPicker, SidePanel, PaymentReceipt],
  templateUrl: './booking-new.html',
  styleUrl: './booking-new.scss',
})
export class BookingNew implements HasUnsavedChanges {
  private readonly service = inject(BookingsService);
  private readonly branches = inject(BranchStore);
  private readonly auth = inject(AuthGateway);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly t = translations();
  private request?: Subscription;
  private readonly branchMenu = viewChild<Menu>('branchMenu');

  protected readonly Source = BookingSource;
  protected readonly steps = STEPS;
  protected readonly nameMax = CUSTOMER_NAME_MAX;
  protected readonly when = dateLabels();
  protected readonly name = localizedName();
  protected readonly canManage = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Booking.Manage]));
  protected readonly branchId = computed(() => this.branches.selectedId());

  protected readonly step = signal<Step>(1);
  protected readonly options = signal<BookingOptions | null>(null);
  protected readonly failed = signal(false);
  protected readonly picked = signal<Choice[]>([]);
  protected readonly slots = signal<BookingSlots | null>(null);
  protected readonly startAt = signal<string | null>(null);
  protected readonly barbers = signal<BookingBarbers | null>(null);
  protected readonly barberId = signal<number | null>(null);
  protected readonly source = signal<BookingSource.Salon | BookingSource.Phone>(BookingSource.Salon);
  protected readonly fullName = signal('');
  protected readonly phone = signal('');
  /** A field speaks up only once the employee has left it, or asked to confirm. */
  protected readonly nameTouched = signal(false);
  protected readonly phoneTouched = signal(false);
  protected readonly paidNow = signal(false);
  protected readonly errors = signal<Record<string, string>>({});
  protected readonly problem = signal<Problem>(null);
  /** The time that was refused, to name it above the times. */
  protected readonly takenTime = signal('');
  protected readonly saving = signal(false);
  protected readonly created = signal<CreatedBooking | null>(null);
  protected readonly paid = linkedSignal<CreatedBooking | null, boolean>({ source: this.created, computation: () => false });
  protected readonly paymentFailed = signal(false);
  /** The saved booking, read once its receipt is asked for. */
  protected readonly receiptFor = signal<BookingDetails | null>(null);
  protected readonly receiptLoading = signal(false);

  protected readonly crumbs = computed<Crumb[]>(() => [{ label: this.t('BOOKINGS.TITLE'), link: '/bookings' }, { label: this.t('BOOKINGS.NEW_TITLE') }]);
  protected readonly total = computed(() => totalOf(this.picked()));
  protected readonly time = computed(() => {
    const startAt = this.startAt();
    return startAt ? this.when.time(salonInstant(startAt)) : '';
  });
  protected readonly barber = computed(() => this.barbers()?.barbers.find((b) => b.id === this.barberId()) ?? null);
  protected readonly empty = computed(() => {
    const options = this.options();
    return !!options && !options.services.length && !options.packages.length && !options.offers.length;
  });
  protected readonly phoneRequired = computed(() => this.source() === BookingSource.Phone);
  protected readonly customerReady = computed(() => {
    const phone = this.phone();
    return !!this.fullName().trim() && (phone ? isEgyptianMobile(toLocalMobile(phone)) : !this.phoneRequired());
  });
  protected readonly nameError = computed(() => (this.nameTouched() && !this.fullName().trim() ? 'BOOKINGS.NEW_NAME_MISSING' : ''));
  protected readonly phoneError = computed(() => {
    if (!this.phoneTouched()) return '';
    const local = toLocalMobile(this.phone());
    if (!local) return this.phoneRequired() ? 'BOOKINGS.NEW_PHONE_MISSING' : '';
    if (isEgyptianMobile(local)) return '';
    return /^1($|[0125])/.test(local) ? 'BOOKINGS.NEW_PHONE_SHORT' : 'BOOKINGS.NEW_PHONE_PREFIX';
  });
  /** Whether the current step has its answer, so «next» means something. */
  protected readonly answered = computed(() => [this.picked().length > 0, !!this.startAt(), this.barberId() !== null, false][this.step() - 1]);
  protected readonly otherBranches = computed<MenuItem[]>(() =>
    this.branches
      .branches()
      .filter((branch) => branch.id !== this.branchId())
      .map((branch) => ({ label: this.name({ nameAr: branch.name.ar, nameEn: branch.name.en }), command: () => this.branches.select(branch.id) })),
  );

  constructor() {
    this.branches.requireOne(true);
    inject(DestroyRef).onDestroy(() => this.branches.requireOne(false));
    effect(() => {
      const branchId = this.branchId();
      untracked(() => {
        // Another branch sells other things at other times.
        this.reset();
        if (branchId !== null) this.loadOptions();
      });
    });
  }

  canLeave(): boolean | Promise<boolean> {
    if (this.created() || !this.picked().length) return true;
    return this.feedback.confirm(this.t('BOOKINGS.NEW_LEAVE_TITLE'), this.t('BOOKINGS.NEW_LEAVE_BODY'), 'BOOKINGS.NEW_LEAVE', 'BOOKINGS.NEW_STAY', true);
  }

  protected loadOptions(): void {
    this.failed.set(false);
    this.request?.unsubscribe();
    this.request = this.service.options(this.branchId()!).subscribe({
      next: ({ data }) => {
        this.options.set(data);
        if (!data) return;
        // What stopped being sold since it was ticked drops out.
        const sold = new Map(Object.values(choicesOf(data)).flat().map((choice) => [choice.key, choice]));
        this.picked.update((picked) => picked.flatMap(({ key }) => sold.get(key) ?? []));
      },
      error: () => this.failed.set(true),
    });
  }

  protected toggle(choice: Choice): void {
    this.picked.update((picked) => (picked.some(({ key }) => key === choice.key) ? picked.filter(({ key }) => key !== choice.key) : [...picked, choice]));
    // The length of the visit changed, and with it the times and who is free.
    this.slots.set(null);
    this.startAt.set(null);
    this.barbers.set(null);
    this.barberId.set(null);
  }

  protected go(step: Step): void {
    this.step.set(step);
    this.failed.set(false);
    // Times pass and get taken: read them again each time they are looked at.
    if (step === 2) this.loadSlots();
    if (step === 3) this.loadBarbers();
  }

  protected loadSlots(): void {
    this.failed.set(false);
    this.request?.unsubscribe();
    this.request = this.service.slots(this.basket()).subscribe({
      next: ({ data }) => {
        this.slots.set(data);
        if (!data?.slots.some((slot) => slot.startAt === this.startAt() && slot.isAvailable)) this.startAt.set(null);
      },
      error: () => this.failed.set(true),
    });
  }

  protected loadBarbers(): void {
    this.failed.set(false);
    this.request?.unsubscribe();
    this.request = this.service.barbers({ ...this.basket(), startAt: this.startAt()! }).subscribe({
      next: ({ data }) => this.barbers.set(data),
      error: (error: HttpErrorResponse) => {
        // The time passed while it was being looked at.
        if (error.status === 400) this.go(2);
        else this.failed.set(true);
      },
    });
  }

  protected pickTime(startAt: string): void {
    this.problem.set(null);
    if (startAt !== this.startAt()) {
      this.barbers.set(null);
      this.barberId.set(null);
    }
    this.startAt.set(startAt);
    this.go(3);
  }

  protected pickBarber(id: number): void {
    this.barberId.set(id);
    this.go(4);
  }

  protected setPhone(value: string): void {
    this.phone.set(value);
    this.errors.set({});
  }

  protected setName(value: string): void {
    this.fullName.set(value);
    this.errors.set({});
  }

  protected confirm(): void {
    if (this.saving()) return;
    if (!this.customerReady()) {
      this.nameTouched.set(true);
      this.phoneTouched.set(true);
      afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('.fields [aria-invalid="true"]')?.focus(), { injector: this.injector });
      return;
    }
    this.saving.set(true);
    this.errors.set({});
    this.problem.set(null);
    this.service.create(this.booking()).subscribe({
      next: ({ data }) => this.confirmed(data!),
      error: (error: HttpErrorResponse) => this.refused(error),
    });
  }

  /** After a lost connection: open the booking if it was saved, or let it be sent again. */
  protected async check(): Promise<void> {
    this.saving.set(true);
    try {
      const fullName = this.fullName().trim();
      const at = Date.parse(salonInstant(this.startAt()!));
      const { data } = await firstValueFrom(this.service.today(this.branchId()!, fullName));
      const found = data?.find((row) => Date.parse(row.startAt) === at && row.customer.fullName === fullName && row.barber.fullName === this.barber()?.fullName);
      if (found) {
        this.picked.set([]);
        await this.router.navigate(['/bookings', found.id]);
      } else {
        this.problem.set(null);
        this.feedback.warning(this.t('BOOKINGS.NEW_NOT_SAVED'));
      }
    } catch {
      // Still no connection: the banner stays.
    } finally {
      this.saving.set(false);
    }
  }

  protected async recordPayment(): Promise<void> {
    const booking = this.created()!;
    const params = { amount: booking.totalPrice, number: booking.bookingNumber, name: this.fullName().trim() };
    if (!(await this.feedback.confirm(this.t('BOOKINGS.PAY_TITLE', params), this.t('BOOKINGS.PAY_BODY', params), 'BOOKINGS.PAY', 'BOOKINGS.BACK_SHORT'))) return;
    this.pay(booking.id);
  }

  protected showReceipt(id: number): void {
    this.receiptLoading.set(true);
    this.request?.unsubscribe();
    this.request = this.service.byId(id).subscribe({
      next: ({ data }) => {
        this.receiptLoading.set(false);
        this.receiptFor.set(data);
      },
      // The interceptor says what went wrong; the button can be pressed again.
      error: () => this.receiptLoading.set(false),
    });
  }

  protected toggleBranches(event: Event): void {
    this.branchMenu()?.toggle(event);
  }

  protected reset(): void {
    this.request?.unsubscribe();
    this.step.set(1);
    this.options.set(null);
    this.failed.set(false);
    this.picked.set([]);
    this.slots.set(null);
    this.startAt.set(null);
    this.barbers.set(null);
    this.barberId.set(null);
    this.source.set(BookingSource.Salon);
    this.fullName.set('');
    this.phone.set('');
    this.nameTouched.set(false);
    this.phoneTouched.set(false);
    this.paidNow.set(false);
    this.errors.set({});
    this.problem.set(null);
    this.saving.set(false);
    this.created.set(null);
    this.paymentFailed.set(false);
    this.receiptFor.set(null);
    this.receiptLoading.set(false);
  }

  protected another(): void {
    this.reset();
    this.loadOptions();
  }

  private basket() {
    return { branchId: this.branchId()!, items: this.picked().map(({ ref }) => ref) };
  }

  private booking(): NewBooking {
    return {
      ...this.basket(),
      startAt: this.startAt()!,
      barberId: this.barberId()!,
      source: this.source(),
      customer: { fullName: this.fullName().trim(), phoneNumber: this.phone() || null },
    };
  }

  private confirmed(booking: CreatedBooking): void {
    this.saving.set(false);
    this.created.set(booking);
    if (this.paidNow()) this.pay(booking.id);
  }

  protected pay(id: number): void {
    this.saving.set(true);
    this.paymentFailed.set(false);
    this.service.setPayment(id, true).subscribe((result) => {
      this.saving.set(false);
      if (result) this.paid.set(true);
      else this.paymentFailed.set(true);
    });
  }

  private refused(error: HttpErrorResponse): void {
    this.saving.set(false);
    const errors: Record<string, string> = error.error?.errors ?? {};
    // No answer at all, or the server broke: it may well have been saved.
    if (error.status < 400 || error.status >= 500) {
      this.problem.set('unsure');
    } else if (error.status === 409 || errors['StartAt'] || errors['BarberId']) {
      this.problem.set('taken');
      this.takenTime.set(this.time());
      this.startAt.set(null);
      this.barbers.set(null);
      this.barberId.set(null);
      this.go(2);
      // An offer may have reached its limit.
      this.loadOptionsQuietly();
    } else if (errors['Items'] || Object.keys(errors).some((key) => key.startsWith('Items['))) {
      this.step.set(1);
      this.loadOptions();
    } else {
      this.errors.set(errors);
    }
  }

  private loadOptionsQuietly(): void {
    this.service.options(this.branchId()!).subscribe(({ data }) => this.options.set(data));
  }
}
