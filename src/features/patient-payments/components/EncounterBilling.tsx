'use client';

import Link from 'next/link';
import { ArrowUpRight, ReceiptText } from 'lucide-react';
import { useState } from 'react';
import { usePatientToken } from '@/src/features/auth/hooks/use-patient-navigation';
import { money, paymentsHref, type BillingProfile, type Invoice } from '../payment.types';
import { usePayments } from '../use-payments';
import { InvoiceDetailContent } from './InvoiceDetail';
import { InvoiceStatus } from './InvoiceTable';
import { ReceiptDialog } from './ReceiptDialog';

const outlineButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-navy bg-white px-4 text-sm font-bold text-navy hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';

/** Tab Viện phí của một lần khám: hiện luôn chi tiết hóa đơn, không bắt sang trang khác. */
export function EncounterBilling({ profile, encounterId }: { profile: BillingProfile; encounterId: string }) {
  const token = usePatientToken();
  if (!token) return <p role="status" className="p-4 text-sm text-ink-muted sm:px-6">Vui lòng đăng nhập lại để xem hóa đơn.</p>;
  return <EncounterInvoices token={token} profile={profile} encounterId={encounterId} />;
}

function EncounterInvoices({ token, profile, encounterId }: { token: string; profile: BillingProfile; encounterId: string }) {
  const { data, error, retry } = usePayments(token, profile.id, encounterId);
  const [selectedId, setSelectedId] = useState('');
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

  // Chưa bấm chọn thì mở hóa đơn còn nợ trước; không còn nợ thì mở hóa đơn đầu tiên.
  let selected = invoices.find(invoice => invoice.id === selectedId);
  if (!selected) selected = invoices.find(invoice => invoice.status === 'UNPAID');
  if (!selected) selected = invoices[0];
  const invoice: Invoice = selected;

  const transactions = data.transactions;
  const receipt = transactions.find(transaction => transaction.id === receiptId && transaction.status === 'SUCCESS');
  let receiptInvoice: Invoice | undefined;
  if (receipt) receiptInvoice = invoices.find(item => item.id === receipt.invoiceId);

  return <section aria-label="Hóa đơn của lần khám">
    {invoices.length > 1 && <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
      <h2 className="text-sm font-semibold text-ink-muted">Lần khám này có {invoices.length} hóa đơn</h2>
      <div role="group" aria-label="Chọn hóa đơn" className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {invoices.map(item => <button key={item.id} type="button" aria-pressed={item.id === invoice.id}
          onClick={() => setSelectedId(item.id)}
          className="flex min-w-0 cursor-pointer flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 text-left hover:border-primary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-tint">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-base font-bold text-ink">{item.kindLabel || 'Hóa đơn'}</span>
            <InvoiceStatus invoice={item} />
          </span>
          <span className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="min-w-0 break-all font-mono text-xs text-ink-muted">{item.code}</span>
            <span className="text-base font-bold text-primary tabular-nums">{money(item.total)}</span>
          </span>
        </button>)}
      </div>
    </div>}
    <InvoiceDetailContent key={invoice.id} invoice={invoice} profile={profile} transactions={transactions} onReceipt={setReceiptId}
      footer={<div className="flex justify-center border-t border-slate-100 pt-4">
        <Link href={paymentsHref(profile.id, { encounter: encounterId })} className={outlineButton}>
          Mở trang Hóa đơn &amp; thanh toán<ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>} />
    {receipt && receiptInvoice && <ReceiptDialog key={receipt.id} invoice={receiptInvoice} transaction={receipt} profile={profile} onClose={() => setReceiptId('')} />}
  </section>;
}
