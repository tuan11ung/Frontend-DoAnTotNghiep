'use client';

import Link from 'next/link';
import { ArrowUpRight, ChevronDown, CircleCheck, ReceiptText } from 'lucide-react';
import { useState } from 'react';
import { usePatientToken } from '@/src/features/auth/hooks/use-patient-navigation';
import { money, paymentDate, paymentsHref, type BillingProfile, type Invoice } from '../payment.types';
import { usePayments } from '../use-payments';
import { InvoiceDetail } from './InvoiceDetail';
import { InvoiceStatus } from './InvoiceTable';
import { ReceiptDialog } from './ReceiptDialog';
import { VnpayPayButton } from './VnpayPayButton';

const outlineButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-navy bg-white px-4 text-sm font-bold text-navy hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';
const textButton = 'inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary';

/** Tab Viện phí của một lần khám: hiện luôn chi tiết hóa đơn, mỗi hóa đơn một dòng, bấm để mở tại chỗ. */
export function EncounterBilling({ profile, encounterId }: { profile: BillingProfile; encounterId: string }) {
  const token = usePatientToken();
  if (!token) return <p role="status" className="p-4 text-sm text-ink-muted sm:px-6">Vui lòng đăng nhập lại để xem hóa đơn.</p>;
  return <EncounterInvoices token={token} profile={profile} encounterId={encounterId} />;
}

function EncounterInvoices({ token, profile, encounterId }: { token: string; profile: BillingProfile; encounterId: string }) {
  const { data, error, retry } = usePayments(token, profile.id, encounterId);
  const [openIds, setOpenIds] = useState<string[] | null>(null);
  // Các dòng đã từng mở rồi đóng lại: giữ nội dung để còn chạy được hiệu ứng thu vào.
  const [closedIds, setClosedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState('');
  const [receiptId, setReceiptId] = useState('');

  if (error) return <div className="flex flex-wrap items-center gap-3 p-4 sm:px-6">
    <p role="alert" className="text-sm text-rose-800">{error}</p>
    <button type="button" onClick={retry} className={outlineButton}>Thử lại</button>
  </div>;
  if (!data) return <p role="status" className="p-4 text-sm text-ink-muted sm:px-6">Đang tải hóa đơn của lần khám…</p>;

  const invoices = data.invoices;
  if (invoices.length === 0) return <div role="status" className="flex flex-col items-center gap-3 px-4 py-12 text-center sm:px-6">
    <span className="grid size-14 place-items-center rounded-full bg-tint text-primary"><ReceiptText aria-hidden="true" className="size-7" /></span>
    <p className="text-base font-medium text-ink-muted">Chưa có hóa đơn cho lần khám này.</p>
  </div>;

  let paidTotal = 0;
  let unpaidTotal = 0;
  for (const item of invoices) {
    if (item.status === 'PAID') paidTotal += item.total;
    if (item.status === 'UNPAID') unpaidTotal += item.total;
  }

  // Hóa đơn đã hủy vẫn nằm trong danh sách nhưng xếp cuối, không tính vào tổng và cách đánh số đợt.
  const activeInvoices = invoices.filter(item => item.status !== 'CANCELLED');
  const listedInvoices = [...activeInvoices, ...invoices.filter(item => item.status === 'CANCELLED')];

  // Chưa bấm gì thì mở hóa đơn còn nợ trước; không còn nợ thì mở dòng đầu.
  let expandedIds: string[];
  if (openIds === null) {
    let first = invoices.find(item => item.status === 'UNPAID');
    if (!first) first = activeInvoices[0];
    if (!first) first = invoices[0];
    expandedIds = [first.id];
  } else {
    expandedIds = openIds;
  }

  // Mỗi dòng đóng mở độc lập: mở dòng này không tự đóng dòng khác, nên dòng vừa bấm đứng yên tại chỗ.
  function toggle(id: string) {
    if (expandedIds.includes(id)) {
      setOpenIds(expandedIds.filter(openId => openId !== id));
      if (!closedIds.includes(id)) setClosedIds([...closedIds, id]);
    } else {
      setOpenIds([...expandedIds, id]);
    }
  }

  const transactions = data.transactions;
  const detail = invoices.find(item => item.id === detailId);
  const receipt = transactions.find(transaction => transaction.id === receiptId && transaction.status === 'SUCCESS');
  let receiptInvoice: Invoice | undefined;
  if (receipt) receiptInvoice = invoices.find(item => item.id === receipt.invoiceId);

  // Trả đủ hết thì nói một lần ở đầu tab, không lặp nhãn trên từng dòng.
  const allPaid = activeInvoices.length > 0 && activeInvoices.every(item => item.status === 'PAID');
  let paidLabel = 'Đã thanh toán';
  if (allPaid) paidLabel = 'Đã thanh toán đủ';

  return <section aria-label="Hóa đơn của lần khám">
    {/* Tổng tiền và lối sang trang hóa đơn nằm trên danh sách, nên mở dòng nào cũng không đẩy chúng đi. */}
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
      <dl className="flex flex-wrap gap-x-8 gap-y-2">
        <div>
          <dt className="flex items-center gap-1.5 text-sm font-medium text-ink-muted">
            {allPaid && <CircleCheck aria-hidden="true" className="size-4 text-emerald-700" />}{paidLabel}
          </dt>
          <dd className="text-lg font-bold text-ink tabular-nums">{money(paidTotal)}</dd>
        </div>
        {unpaidTotal > 0 && <div>
          <dt className="text-sm font-medium text-ink-muted">Còn phải trả</dt>
          <dd className="text-lg font-bold text-rose-600 tabular-nums">{money(unpaidTotal)}</dd>
        </div>}
      </dl>
      <Link href={paymentsHref(profile.id, { encounter: encounterId })} className={`${textButton} gap-1`}>
        Trang Hóa đơn &amp; thanh toán<ArrowUpRight aria-hidden="true" className="size-4" />
      </Link>
    </div>

    <ul className="divide-y divide-slate-200">
      {listedInvoices.map(item => {
        const open = expandedIds.includes(item.id);
        let chevron = 'size-5 shrink-0 text-ink-muted transition-transform duration-300 motion-reduce:transition-none';
        // Chiều cao chạy từ 0fr đến 1fr nên không cần biết trước nội dung cao bao nhiêu.
        let panel = 'invisible grid-rows-[0fr]';
        if (open) {
          chevron = `${chevron} rotate-180`;
          panel = 'grid-rows-[1fr]';
        }
        // Dòng chưa mở lần nào thì chưa dựng nội dung, tránh gọi trước các API thanh toán.
        const hasContent = open || closedIds.includes(item.id);
        const showStatus = !allPaid || item.status !== 'PAID';
        let nameColor = 'text-ink';
        let amountStyle = 'text-ink';
        if (item.status === 'CANCELLED') {
          nameColor = 'text-ink-muted';
          amountStyle = 'text-ink-muted';
          // Gạch ngang để báo số tiền không còn hiệu lực; 0 đồng thì không có gì để gạch.
          if (item.total > 0) amountStyle = 'text-ink-muted line-through';
        }
        return <li key={item.id}>
          <button type="button" aria-expanded={open} aria-controls={`invoice-${item.id}`} onClick={() => toggle(item.id)}
            className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary hover:bg-slate-50 sm:px-6`}>
            <span className="min-w-0 flex-1">
              <span className={`block text-base font-bold ${nameColor}`}>{invoiceName(item, activeInvoices)}</span>
              <span className="block text-sm text-ink-muted tabular-nums">{paymentDate(item.issuedAt)}</span>
            </span>
            <span className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
              {showStatus && <InvoiceStatus invoice={item} />}
              <span className={`text-right text-base font-bold tabular-nums sm:w-28 ${amountStyle}`}>{money(item.total)}</span>
            </span>
            <ChevronDown aria-hidden="true" className={chevron} />
          </button>
          <div id={`invoice-${item.id}`} inert={!open} className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none ${panel}`}>
            <div className="min-h-0 overflow-hidden">
              {hasContent && <div className="px-4 pb-1 sm:px-6">
                <InvoiceSummary invoice={item} onDetail={() => setDetailId(item.id)} />
              </div>}
            </div>
          </div>
        </li>;
      })}
    </ul>

    {detail && !receipt && <InvoiceDetail key={detail.id} invoice={detail} profile={profile} transactions={transactions} onReceipt={setReceiptId} onClose={() => setDetailId('')} hideCodes />}
    {receipt && receiptInvoice && <ReceiptDialog key={receipt.id} invoice={receiptInvoice} transaction={receipt} profile={profile} onClose={() => setReceiptId('')} />}
  </section>;
}

/** Cùng một lần khám có nhiều đợt cùng tên thì đánh số theo thứ tự thời gian để phân biệt. */
function invoiceName(invoice: Invoice, activeInvoices: Invoice[]) {
  let name = 'Hóa đơn';
  if (invoice.kindLabel) name = invoice.kindLabel;
  const sameKind = activeInvoices.filter(item => item.kindLabel === invoice.kindLabel);
  sameKind.sort((first, second) => String(first.issuedAt).localeCompare(String(second.issuedAt)));
  const position = sameKind.findIndex(item => item.id === invoice.id);
  if (sameKind.length > 1 && position >= 0) return `${name} ${position + 1}`;
  return name;
}

/** Phần mở ra dưới một dòng: các khoản thu, nút thanh toán nếu còn nợ và lối xem hóa đơn đầy đủ. */
function InvoiceSummary({ invoice, onDetail }: { invoice: Invoice; onDetail: () => void }) {
  let lines = invoice.lines;
  // Cơ sở không gửi chi tiết thì chỉ có hai dòng gộp; bỏ dòng 0 đồng cho đỡ thừa.
  if (!invoice.completeBreakdown) lines = lines.filter(line => line.unitPrice > 0);

  // Chừa bên phải đúng bằng mũi tên của dòng, để số tiền từng khoản thẳng cột với số tiền hóa đơn.
  return <div className="pr-8">
    {lines.length > 0 && <ul className="border-t border-dashed border-slate-300 pt-1">
      {lines.map(line => <li key={line.id} className="flex justify-between gap-4 py-1.5 text-sm text-ink">
        <span className="min-w-0 wrap-anywhere">{line.name}</span>
        <span className="shrink-0 tabular-nums">{money(line.unitPrice * line.quantity)}</span>
      </li>)}
    </ul>}
    {invoice.status === 'UNPAID' && <div className="py-2"><VnpayPayButton invoice={invoice} /></div>}
    <button type="button" onClick={onDetail} className={textButton}>Xem hóa đơn đầy đủ</button>
  </div>;
}
