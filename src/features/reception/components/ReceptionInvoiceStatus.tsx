import type { ReceptionInvoice } from '../api/reception-api';
import { StatusBadge } from '@/src/shared/components/StatusBadge';

const statusTone = { UNPAID: 'warning', PAID: 'success', CANCELLED: 'neutral' } as const;

export function ReceptionInvoiceStatus({ invoice }: { invoice: ReceptionInvoice }) {
  return <StatusBadge tone={statusTone[invoice.status] ?? 'neutral'}>
    {invoice.statusLabel || 'Chưa xác định'}
  </StatusBadge>;
}
