import type { ReceptionInvoice } from '../api/reception-api';

export function invoiceKindLabel(invoice: ReceptionInvoice) {
  const labels = { CONSULTATION: 'Tiền khám', CONSULTATION_ADJUST: 'Điều chỉnh tiền khám', PARACLINICAL: 'Tiền dịch vụ', LEGACY: '-' };
  return invoice.kindLabel?.trim() || (invoice.kind && labels[invoice.kind]) || '-';
}
