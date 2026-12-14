'use client';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Info } from 'lucide-react';
import { CarePaymentBadge } from '@/src/shared/components/CarePaymentBadge';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { paymentsHref } from '../payment.types';
import { money, paymentDate, type BillingProfile, type Invoice, type PaymentTransaction } from '../payment.types';
import { PaymentDialog } from './PaymentDialog';
import { InvoiceStatus } from './InvoiceTable';
import { PaymentHistory } from './PaymentHistory';
import { VnpayPayButton } from './VnpayPayButton';
import { PaymentRefunds } from './PaymentRefunds';

const cell = 'border border-slate-200 px-3 py-3';
type InvoiceTab = 'detail' | 'history';
const invoiceTabs: { id: InvoiceTab; label: string }[] = [
  { id: 'detail', label: 'Chi tiết' },
  { id: 'history', label: 'Lịch sử giao dịch' },
];
type InvoiceDetailProps = { invoice: Invoice; profile: BillingProfile; transactions: PaymentTransaction[]; onReceipt: (id: string) => void };

/**
 * Lời nhắc người bệnh cần làm gì tiếp theo. Trả về chuỗi rỗng khi không có gì cần làm:
 * trạng thái đã thanh toán đã hiện ở bảng tóm tắt, biên nhận nằm ở tab Lịch sử giao dịch.
 */
function invoiceNote(invoice: Invoice): string {
  if (invoice.status === 'CANCELLED') return 'Hóa đơn đã hủy. Bạn không cần thanh toán hóa đơn này.';
  if (invoice.status === 'PAID') {
    // Trả tiền khám trước nhưng chưa check-in thì vẫn còn việc phải làm.
    if (invoice.kind === 'CONSULTATION' && !invoice.encounterId && invoice.consultationPaymentStatus !== 'UNPAID') {
      return 'Đã thanh toán tiền khám trước. Khi đến bệnh viện, vui lòng check-in và chờ gọi tại phòng khám.';
    }
    return '';
  }
  if (invoice.kind === 'CONSULTATION') return 'Tiền khám cần được thanh toán trước khi vào khám. Nếu đã trả trước, khi đến bệnh viện bạn chỉ cần check-in và chờ gọi.';
  if (invoice.kind === 'PARACLINICAL') return 'Vui lòng thanh toán đợt CLS tại quầy trước khi tới phòng thực hiện.';
  return 'Vui lòng thanh toán tại quầy lễ tân.';
}

/** Dialog chi tiết hóa đơn, mở từ trang Hóa đơn & thanh toán và tab Viện phí của lần khám. */
export function InvoiceDetail({ invoice, profile, transactions, onReceipt, onClose, hideCodes }: InvoiceDetailProps & { onClose: () => void; hideCodes?: boolean }) {
  return <PaymentDialog title={`Thông tin thanh toán${invoice.kindLabel ? ` · ${invoice.kindLabel}` : ''}`} onClose={onClose} wide>
    <InvoiceDetailContent invoice={invoice} profile={profile} transactions={transactions} onReceipt={onReceipt} hideCodes={hideCodes}
      footer={<div className="flex justify-center border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="rounded border border-slate-200 px-5 py-2 text-xs text-slate-600 hover:bg-slate-50">Đóng</button></div>} />
  </PaymentDialog>;
}

function InvoiceDetailContent({ invoice, profile, transactions, onReceipt, footer, hideCodes = false }: InvoiceDetailProps & {
  footer?: ReactNode;
  /** true: bỏ dòng mã hóa đơn và mã lần khám ở đầu nội dung. */
  hideCodes?: boolean;
}) {
  const [tab, setTab] = useState<InvoiceTab>('detail');
  const payments = transactions.filter(t => t.invoiceId === invoice.id);
  const paid = invoice.status === 'PAID';
  const note = invoiceNote(invoice);
  const discount = invoice.discounts?.reduce((sum, item) => sum + item.amount, 0);
  const summary = [
    { label: 'Cơ sở khám', content: invoice.facility },
    { label: 'Ngày lập hóa đơn', content: paymentDate(invoice.issuedAt) },
    { label: 'Trạng thái', content: <InvoiceStatus invoice={invoice} /> },
    { label: 'Người khám', content: profile.name },
    { label: 'Tổng chi phí', content: invoice.subtotal === null ? '-' : money(invoice.subtotal) },
    { label: 'Số tiền giảm trừ', content: discount === undefined ? 'Chưa cung cấp' : money(discount) },
    { label: 'Số tiền đã trả', content: money(paid ? invoice.total : 0) },
    { label: 'Số tiền còn phải trả', content: <span className={!paid ? 'font-bold text-rose-600' : 'font-medium'}>{money(invoice.status === 'UNPAID' ? invoice.total : 0)}</span> },
  ];
  return <div className="space-y-5 p-4 sm:p-5">
      {!hideCodes && <p className="text-xs text-slate-500">Mã hóa đơn: <strong className="font-mono text-sm font-medium text-slate-800">{invoice.code}</strong> · {invoice.encounterCode}</p>}
      <dl className="grid overflow-hidden rounded border-t border-l border-slate-200 md:grid-cols-2">{summary.map(item => <div key={item.label} className="grid grid-cols-[minmax(100px,0.8fr)_minmax(0,1.5fr)] border-r border-b border-slate-200 text-xs leading-6"><dt className="flex items-center border-r border-slate-200 bg-slate-50 px-3 py-3 font-medium text-slate-600">{item.label}</dt><dd className="min-w-0 px-4 py-3 break-words text-sm text-slate-800">{item.content}</dd></div>)}</dl>
      <UnderlineTabs compact ariaLabel="Thông tin hóa đơn" className="border-b border-slate-200" items={invoiceTabs} current={tab} onSelect={setTab} />
      {tab === 'history' ? <div role="region" aria-label="Lịch sử giao dịch"><PaymentHistory transactions={payments} invoices={[invoice]} profileName={profile.name} onReceipt={onReceipt} /></div> : <div role="region" aria-label="Chi tiết" className="space-y-4">
        <ScrollableTable label="Các khoản thu" visibleRows={5.5}>
          <table className="w-full min-w-[640px] border-collapse text-left text-sm leading-6"><caption className="sr-only">Chi tiết chi phí khám bệnh, cận lâm sàng và thuốc</caption><thead className="text-xs bg-slate-50"><tr>{['TT', 'Nội dung', 'Đơn giá gốc', 'SL', 'Thành tiền gốc'].map((label, index) => <th key={label} scope="col" className={`${cell} font-semibold ${index === 2 || index === 4 ? 'text-right' : index === 0 || index === 3 ? 'text-center' : ''}`}>{label}</th>)}</tr></thead>
            <tbody>{invoice.lines.map((line, index) => <tr key={line.id}><td className={`${cell} text-center`}>{index + 1}</td><td className={cell}><p className="text-sm">{line.name}</p><span className="text-[10px] text-slate-400">{line.group === 'CONSULTATION' ? 'Khám bệnh' : line.group === 'CLS' ? 'Cận lâm sàng' : 'Thuốc'}</span>{line.insuranceDiscountPercent === 80 && line.originalUnitPrice != null && <p className="text-[10px] text-emerald-700">Giảm BHYT {money(line.insuranceDiscountAmount ?? 0)} · Bệnh nhân trả {money(line.unitPrice)}</p>}</td><td className={`${cell} text-right whitespace-nowrap text-sm tabular-nums`}>{money(line.originalUnitPrice ?? line.unitPrice)}<span className="block text-[10px] text-slate-400">/ {line.unit}</span></td><td className={`${cell} text-center`}>{line.quantity}</td><td className={`${cell} text-right whitespace-nowrap`}>{money((line.originalUnitPrice ?? line.unitPrice) * line.quantity)}</td></tr>)}</tbody>
            <tfoot><tr className="font-semibold"><th colSpan={4} scope="row" className={`${cell} text-right`}>Tổng chi phí</th><td className={`${cell} text-right text-sm tabular-nums`}>{invoice.subtotal === null ? '-' : money(invoice.subtotal)}</td></tr>{invoice.discounts?.map(item => <tr key={item.label}><th colSpan={4} scope="row" className={`${cell} text-right font-normal text-slate-500`}>{item.label}</th><td className={`${cell} text-right text-emerald-700`}>−{money(item.amount)}</td></tr>)}<tr className="bg-slate-50 font-bold"><th colSpan={4} scope="row" className={`${cell} text-right`}>Tổng thanh toán sau giảm trừ</th><td className={`${cell} text-right text-sm tabular-nums text-primary`}>{money(invoice.total)}</td></tr></tfoot>
          </table>
        </ScrollableTable>
        {invoice.status === 'UNPAID' && <VnpayPayButton invoice={invoice} />}
        {!invoice.completeBreakdown && <p className="text-xs leading-6 text-amber-700">Cơ sở chưa cung cấp đầy đủ chi tiết thuốc, giảm trừ hoặc tổng chi phí trước giảm trừ. Tổng thanh toán được lấy từ hóa đơn.</p>}
        {invoice.kind !== 'PARACLINICAL' && invoice.consultationPaymentStatus && <div className="space-y-2 rounded-lg bg-tint p-3 text-sm"><p>Phí khám hiện tại: <CarePaymentBadge status={invoice.consultationPaymentStatus} /></p>{invoice.consultationPaymentStatus === 'UNPAID' && <p>Cần thanh toán đủ phí khám mới trước khi vào phòng khám.</p>}{invoice.consultationInvoiceId && String(invoice.consultationInvoiceId) !== invoice.id && <Link className="font-semibold text-primary underline" href={paymentsHref(invoice.profileId, { invoice: String(invoice.consultationInvoiceId) })}>Xem hóa đơn phí khám hiện tại</Link>}</div>}
        <PaymentRefunds refunds={invoice.refunds ?? []} />
        {note && <p className="flex gap-2.5 rounded-lg border border-tint-border bg-tint px-4 py-3 text-sm leading-6 text-ink"><Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />{note}</p>}
      </div>}
      {footer}
  </div>;
}
