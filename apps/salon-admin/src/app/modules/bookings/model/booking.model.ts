import { PageQuery } from '@shared/core/list/list-service';

export enum BookingStatus {
  Confirmed = 1,
  Completed = 4,
  NoShow = 5,
  Cancelled = 6,
  AwaitingPayment = 7,
  PaymentExpired = 8,
}

export enum PaymentMethod {
  Card = 0,
  Wallet = 1,
  Points = 2,
  /** At the salon: recorded by an employee once the money is taken. */
  Salon = 3,
}

/** Where the booking was made. */
export enum BookingSource {
  App = 0,
  Salon = 1,
  Phone = 2,
}

export enum BookingItemType {
  Service = 0,
  Package = 1,
  Offer = 2,
}

/** Only an available barber can be chosen. */
export enum BarberAvailability {
  Available = 0,
  Busy = 1,
  NotWorking = 2,
}

/** The most items, and the longest customer name, the API accepts. */
export const BOOKING_ITEMS_MAX = 10;
export const CUSTOMER_NAME_MAX = 100;

export enum CancelReason {
  ChangeOfPlans = 0,
  BookedByMistake = 1,
  WantAnotherTime = 2,
  Other = 3,
}

export enum CardPaymentStatus {
  Paid = 1,
  Refunded = 3,
  RefundFailed = 4,
}

export enum RefundStatus {
  Waiting = 0,
  Sent = 1,
}

/** The list's tabs, as the API numbers them. */
export enum BookingTab {
  All = 0,
  Today = 1,
  Upcoming = 2,
  Past = 3,
}

export interface CardPayment {
  paymentId: number;
  reference: string;
  transactionId: number;
  cardBrand: string;
  cardLast4: string;
  paidAt: string;
  status: CardPaymentStatus;
  refundAmount: number | null;
  refundedAt: string | null;
  failureMessage: string | null;
}

/** The longest reason the API accepts when the salon cancels. */
export const CANCEL_REASON_MAX = 500;

/** `reason` is the customer's pick; `note` is what the salon wrote. */
export interface Cancellation {
  cancelledAt: string;
  cancelledByBranch: boolean;
  cancelledByName: string | null;
  reason: CancelReason | null;
  note: string | null;
}

export interface ItemName {
  nameAr: string;
  nameEn: string;
}

export interface CustomerSummary {
  fullName: string;
  /** Null for a customer booked at the salon without one. */
  phoneNumber: string | null;
}

export interface BookingListItem {
  id: number;
  bookingNumber: string;
  startAt: string;
  source: BookingSource;
  customer: CustomerSummary;
  items: ItemName[];
  barber: { fullName: string };
  status: BookingStatus;
  isInProgress: boolean;
  /** `isPaid` is false only for a booking paid at the salon and not recorded yet. */
  payment: { method: PaymentMethod; totalPrice: number; isPaid: boolean };
  refund: BookingRefund | null;
}

/** Money owed back after a cancellation or a missed booking. */
export interface BookingRefund {
  status: RefundStatus;
  amount: number;
  feeAmount: number | null;
}

export interface BookingDetails extends Omit<BookingListItem, 'customer' | 'barber' | 'items' | 'payment'> {
  startedAt: string | null;
  /** The employee who made it; null for app bookings. */
  createdByName: string | null;
  durationMinutes: number;
  barber: { id: number; fullName: string; averageRating: number | null };
  chair: { id: number; name: string };
  branch: { id: number; nameAr: string; nameEn: string };
  items: (ItemName & { durationMinutes: number; price: number })[];
  payment: {
    method: PaymentMethod;
    totalPrice: number;
    subtotal: number;
    couponCode: string | null;
    couponDiscount: number;
    pointsUsed: number;
    pointsDiscount: number;
    card: CardPayment | null;
    isPaid: boolean;
    paidAt: string | null;
    /** The employee who recorded it; null for online payments. */
    paidByName: string | null;
  };
  cancellation: Cancellation | null;
  /** No account behind a dashboard booking, so no id and no history. */
  customer: CustomerSummary & { id: number | null; visitsCount: number | null; noShowCount: number | null };
  actions: {
    canStart: boolean;
    canComplete: boolean;
    canNoShow: boolean;
    canCancel: boolean;
    canReassign: boolean;
    canRetryCardRefund: boolean;
    canMarkCardRefunded: boolean;
    canMarkPaid: boolean;
    canUndoPayment: boolean;
  };
}

export interface BookingsQuery extends PageQuery {
  tab?: BookingTab;
  branchId?: number;
  customerId?: number;
  barberId?: number;
  couponId?: number;
  statuses?: BookingStatus[];
  paymentMethods?: PaymentMethod[];
  sources?: BookingSource[];
  /** Finished visits whose payment is not recorded yet. */
  completedUnpaid?: boolean;
  dateFrom?: string;
  dateTo?: string;
}

/** A service in the branch, as it can be booked right now. */
export interface BookableService extends ItemName {
  id: number;
  price: number;
}

/** A package or a running offer; `price` is what the customer pays. */
export interface BookableBundle extends BookableService {
  originalPrice: number;
  services: (ItemName & { id: number })[];
}

export interface BookingOptions {
  services: BookableService[];
  packages: (BookableBundle & { savings: number })[];
  offers: (BookableBundle & { savingPercent: number; imageUrl: string | null; endsAt: string | null })[];
}

export interface BookingItemRef {
  itemType: BookingItemType;
  id: number;
}

export interface SlotsRequest {
  branchId: number;
  items: BookingItemRef[];
}

/** `startAt` and `endAt` are Cairo wall time without an offset; `startAt` goes back as it came. */
export interface BookingSlot {
  startAt: string;
  endAt: string;
  isAvailable: boolean;
}

export interface BookingSlots {
  durationMinutes: number;
  totalPrice: number;
  slots: BookingSlot[];
}

export interface BarbersRequest extends SlotsRequest {
  startAt: string;
}

export interface BookableBarber {
  id: number;
  fullName: string;
  imageUrl: string | null;
  averageRating: number | null;
  reviewsCount: number;
  status: BarberAvailability;
}

export interface BookingBarbers {
  anyAvailable: boolean;
  barbers: BookableBarber[];
}

export interface NewBooking extends BarbersRequest {
  barberId: number;
  source: BookingSource.Salon | BookingSource.Phone;
  customer: { fullName: string; phoneNumber: string | null };
}

export interface CreatedBooking {
  id: number;
  bookingNumber: string;
  status: BookingStatus;
  source: BookingSource;
  startAt: string;
  endAt: string;
  barberId: number;
  barberFullName: string;
  totalPrice: number;
}
