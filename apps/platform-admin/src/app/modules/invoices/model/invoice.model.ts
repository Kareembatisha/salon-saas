import { PageQuery } from '@shared/core/list/list-service';
import { BillingPeriod } from '../../salons/model/salon.model';

export enum InvoiceStatus {
  Pending = 0,
  Paid = 1,
  Failed = 2,
}

export enum PaymentMethod {
  Card = 0,
  Wallet = 1,
}

export interface Invoice {
  id: number;
  number: number;
  salonId: number;
  salonNameAr: string;
  salonNameEn: string;
  /** Not in every answer; shown under the salon's name when it is. */
  ownerName?: string | null;
  planNameAr: string;
  planNameEn: string;
  period: BillingPeriod;
  amount: number;
  status: InvoiceStatus;
  /** Null until a payment is attempted with a method. */
  method: PaymentMethod | null;
  createdAt: string;
  paidAt: string | null;
}

export interface InvoiceDetails extends Invoice {
  periodStart: string;
  periodEnd: string;
  transactionId: string | null;
}

export interface InvoicesQuery extends PageQuery {
  status?: InvoiceStatus;
  salonId?: number;
  /** `yyyy-MM-dd` */
  from?: string;
  to?: string;
}
