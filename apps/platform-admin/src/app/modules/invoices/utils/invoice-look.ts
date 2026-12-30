import { StatusTone } from '@shared/components/status-badge/status-badge';
import { InvoiceStatus } from '../model/invoice.model';

const TONES: Record<InvoiceStatus, StatusTone> = {
  [InvoiceStatus.Pending]: 'warning',
  [InvoiceStatus.Paid]: 'success',
  [InvoiceStatus.Failed]: 'danger',
};

export const invoiceTone = (status: InvoiceStatus): StatusTone => TONES[status];
