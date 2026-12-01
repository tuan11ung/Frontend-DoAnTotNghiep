import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { useEffect, useState, type ReactNode } from 'react';
import { useReceptionData } from '../ReceptionDataProvider';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { AdminTable } from '@/src/shared/components/admin-table/AdminTable';
import { money, paymentDate } from '@/src/features/patient-payments/payment.types';
import type { ReceptionInvoiceDetail, ReceptionPatient } from '../api/reception-api';

export function ReceptionInvoiceDetails({ detail, demo, paymentContent }: {
  detail: ReceptionInvoiceDetail;
  demo: boolean;
  paymentContent?: ReactNode;
}) {
  const { context, invoice, transactions } = detail;
  const { api } = useReceptionData();
  const [patient, setPatient] = useState<ReceptionPatient | null>(null);
  const patientId = context?.patientId;
  const patientName = context?.patientName || invoice.patientName;
  useEffect(() => {
    if (!patientId || !patientName) return;
    const controller = new AbortController();
    api.patients(patientName, controller.signal).then(patients => {
      if (!controller.signal.aborted) setPatient(patients.find(item => item.id === patientId) ?? null);
    }).catch(() => {});
    return () => controller.abort();
  }, [api, patientId, patientName]);
  const patientInfo = patient?.id === patientId ? patient : null;
  const lines = detail.lines ?? [
    { name: 'Tiền khám', amount: detail.consultationAmount, cancelled: false },
    { name: 'Cận lâm sàng', amount: detail.paraclinicalAmount, cancelled: false },
  ];
  const completed = transactions.filter(transaction => transaction.status === 'SUCCESS' ||
    (demo && !transaction.status && transaction.statusLabel === 'Thành công'));
  const paidInFull = invoice.status === 'PAID';
  const amountConfirmed = paidInFull && (
    (completed.length === 1 && completed[0].amount === invoice.totalAmount)
    || (invoice.totalAmount === 0 && transactions.length === 0)
  );
  const awaitingPayment = invoice.status === 'UNPAID' && transactions.every(
    transaction => transaction.status === 'PENDING' || transaction.status === 'FAILED',
  );
  const gross = demo ? detail.consultationAmount + detail.paraclinicalAmount : detail.originalTotalAmount;
  const reduction = demo ? detail.deduction : detail.insuranceDiscountAmount;
  const reductionLabel = demo ? 'Giảm trừ' : `BHYT chi trả${detail.insuranceDiscountPercent ? ` ${detail.insuranceDiscountPercent}%` : ''}`;
  const totals: [string, number | null | undefined][] = [];
  if (reduction != null && reduction > 0) {
    totals.push(['Tổng chi phí', gross], [reductionLabel, reduction]);
  }
  const paidAmount = amountConfirmed ? invoice.totalAmount : awaitingPayment ? 0 : undefined;
  const due = paidInFull ? 0 : awaitingPayment ? invoice.totalAmount : undefined;
  const highlight = paidInFull ? 'paid' : invoice.status === 'UNPAID' ? 'due' : null;

  return <div className="space-y-4 bg-white mc-body">
    <div className="grid gap-6 md:grid-cols-[2fr_3fr]">
      <section aria-label="Thông tin bệnh nhân" className="min-w-0 space-y-3">
        <h3 className="mc-card-heading font-semibold text-slate-900">Thông tin bệnh nhân</h3>
        <dl className="space-y-3">{[
          ['Họ tên', patientName],
          ['Ngày sinh', patientInfo?.dob ? formatDisplayDate(patientInfo.dob) : undefined],
          ['CCCD', context?.maskedNationalId || patientInfo?.maskedNationalId],
          ['Số thẻ BHYT', patientInfo?.insuranceNo],
        ].map(([label, value]) => <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-3">
          <dt className="mc-body font-normal text-slate-600">{label}</dt>
          <dd className="min-w-0 break-words font-medium text-slate-800">{value || '-'}</dd>
        </div>)}</dl>
      </section>
      <section aria-label="Thông tin hóa đơn" className="min-w-0 space-y-3 md:border-l md:border-slate-200 md:pl-6">
        <h3 className="mc-card-heading font-semibold text-slate-900">Thông tin hóa đơn</h3>
        <dl className="space-y-3">{[
          ['Mã hóa đơn', invoice.invoiceCode],
          ['Ngày tạo', invoice.createdAt ? paymentDate(invoice.createdAt) : undefined],
        ].map(([label, value]) => <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-3">
          <dt className="mc-body font-normal text-slate-600">{label}</dt>
          <dd className="min-w-0 break-words font-medium text-slate-800">{value || '-'}</dd>
        </div>)}</dl>
        <section aria-label="Chi tiết dịch vụ" className="space-y-2">
          <h3 className="mc-card-heading font-semibold text-slate-900">Chi tiết dịch vụ</h3>
          <AdminTable label="Bảng chi tiết dịch vụ" className="rounded-none border-0" maxHeight="min(28dvh, 15rem)" stickyHeader>
          <table className="w-full min-w-[280px] table-fixed text-left mc-body">
            <colgroup><col /><col className="w-32" /></colgroup>
            <thead className="bg-white"><tr>
              <th scope="col" className="px-2.5 py-2 font-semibold">Tên dịch vụ</th>
              <th scope="col" className="px-2.5 py-2 text-right font-semibold">Chi phí dịch vụ</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((line, index) => <AdminDetailRow key={index} title="Chi tiết dịch vụ" fields={[["Dịch vụ", line.name], ["Chi phí dịch vụ", formatAmount(line.originalAmount ?? line.amount, "-")], ["Trạng thái", line.cancelled ? "Đã hủy" : "Đang áp dụng"]]}>
                <td className="px-2.5 py-2! align-top! [overflow-wrap:anywhere]">{line.name}{line.cancelled && <span className="mt-1 block mc-caption text-slate-600">Đã hủy</span>}</td>
                <td className="px-2.5 py-2! text-right align-top! font-medium whitespace-nowrap tabular-nums">{formatAmount(line.originalAmount ?? line.amount, '-')}</td>
              </AdminDetailRow>)}
              {!lines.length && <tr><td colSpan={2} className="px-3 py-3 text-slate-600">Chưa có chi tiết dịch vụ.</td></tr>}
            </tbody>
          </table>
          </AdminTable>
          <dl className="space-y-2 border-t border-slate-200 pt-2 mc-body">
            {totals.map(([label, value], index) => <div key={label} className="flex justify-between gap-3">
              <dt className="text-slate-600">{label}</dt>
              <dd className="shrink-0 font-medium tabular-nums">{index > 0 ? '−' : ''}{formatAmount(value, '-')}</dd>
            </div>)}
            <div className="flex justify-between gap-3 font-semibold">
              <dt>Bệnh nhân chi trả</dt><dd className="shrink-0 tabular-nums">{formatAmount(invoice.totalAmount, '-')}</dd>
            </div>
          </dl>
        </section>
      </section>
    </div>
    <section aria-labelledby="invoice-payment-title" className="min-w-0 space-y-3 border-t border-slate-200 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="invoice-payment-title" className="mc-card-heading font-semibold text-slate-900">Thu ngân</h3>
      </div>
      {highlight && <dl className="pb-1">
        <dt className="mc-form-label font-medium text-slate-600">{highlight === 'paid' ? 'Đã thanh toán' : 'Còn phải thu'}</dt>
        <dd className={`mt-1 text-xl leading-7 font-bold tabular-nums ${highlight === 'paid' ? 'text-emerald-700' : 'text-blue-800'}`}>
          {formatAmount(highlight === 'paid' ? paidAmount : due, 'Chưa xác định')}
        </dd>
      </dl>}
      {paymentContent}
    </section>
  </div>;
}

function formatAmount(amount: number | null | undefined, fallback: string) {
  return amount == null ? fallback : money(amount);
}
