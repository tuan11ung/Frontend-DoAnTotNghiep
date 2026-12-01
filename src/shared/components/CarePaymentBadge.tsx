import { StatusBadge } from './StatusBadge';

export type CarePaymentStatus = 'PAID' | 'UNPAID' | 'FEE_PENDING' | 'NOT_BILLED' | 'CANCELLED';

export function CarePaymentBadge({ status }: { status?: CarePaymentStatus | null; soft?: boolean }) {
  if (!status) return null;
  const labels: Record<CarePaymentStatus, string> = {
    PAID: 'Đã thanh toán', UNPAID: 'Chờ thanh toán', FEE_PENDING: 'Chưa xác định phí',
    NOT_BILLED: 'Chưa có hóa đơn', CANCELLED: 'Hóa đơn đã hủy',
  };
  const tone = status === 'PAID' ? 'success' : status === 'CANCELLED' || status === 'NOT_BILLED' ? 'neutral' : 'warning';
  return <StatusBadge tone={tone} wrap>{labels[status]}</StatusBadge>;
}
