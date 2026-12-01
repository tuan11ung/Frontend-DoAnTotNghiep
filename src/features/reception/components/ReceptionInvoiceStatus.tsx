import type { ReceptionInvoice } from '../api/reception-api';
import { StatusBadge } from '@/src/shared/components/StatusBadge';

const statusStyle = {
  UNPAID: 'bg-amber-50 text-amber-800',
  PAID: 'bg-emerald-50 text-emerald-800',
  CANCELLED: 'bg-slate-100 text-slate-600',
};

export function ReceptionInvoiceStatus({ invoice }: { invoice: ReceptionInvoice }) {
  return <StatusBadge className={statusStyle[invoice.status] ?? statusStyle.CANCELLED}>
    {invoice.statusLabel || 'Chưa xác định'}
  </StatusBadge>;
}
