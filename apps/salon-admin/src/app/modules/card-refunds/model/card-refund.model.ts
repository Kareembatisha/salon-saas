import { PageQuery } from '@shared/core/list/list-service';
import { CustomerSummary } from '../../bookings/model/booking.model';

export interface FailedRefund {
  paymentId: number;
  bookingId: number;
  bookingNumber: string;
  canOpenBooking: boolean;
  customer: CustomerSummary;
  /** The gateway cannot retry it; it is paid back by hand. */
  manualRefundOnly: boolean;
  /** Card or wallet, as `BOOKINGS.METHOD_n` names them. */
  paymentMethod: number;
  cardBrand: string;
  cardLast4: string;
  /** What to search Paymob for. */
  reference: string;
  paidAt: string;
  amount: number;
  failureMessage: string;
  failedAt: string;
}

/** A table row; the payment is what identifies it. */
export type RefundRow = FailedRefund & { id: number };

export interface RefundsQuery extends PageQuery {
  branchId?: number;
}
