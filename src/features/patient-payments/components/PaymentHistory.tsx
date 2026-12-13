'use client';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';

import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminTableText } from '@/src/shared/components/admin-table/AdminTableText';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import { StatusBadge, type StatusBadgeTone } from '@/src/shared/components/StatusBadge';
import { useState } from 'react';
import { ArrowDownUp, CircleDollarSign, FileCheck2, Info, ReceiptText, RotateCw, Wallet } from 'lucide-react';
import { methodLabels, money, paymentDate, statusLabels, type Invoice, type PaymentTransaction } from '../payment.types';

const cell = 'px-4 py-4 align-middle';
const heading = 'px-4 py-3 font-semibold whitespace-nowrap';
const sortButton = 'inline-flex items-center gap-2 whitespace-nowrap';
const control = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-ink hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary';
const transactionTones: Record<PaymentTransaction['status'], StatusBadgeTone> = { SUCCESS: 'success', PENDING: 'warning', FAILED: 'danger', CANCELLED: 'neutral' };
const statuses = [{ id: 'ALL', label: 'Tất cả giao dịch' }, { id: 'SUCCESS', label: 'Thành công' }, { id: 'PENDING', label: 'Đang chờ' }, { id: 'FAILED', label: 'Thất bại' }, { id: 'CANCELLED', label: 'Đã hủy' }];

export function PaymentHistory({ transactions, invoices, profileName, onReceipt, onReload }: { transactions: PaymentTransaction[]; invoices: Invoice[]; profileName: string; onReceipt: (id: string) => void; onReload?: () => void }) {
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState('ALL');
  const [method, setMethod] = useState('ALL');
  const [sort, setSort] = useState<{ field: 'createdAt' | 'amount'; descending: boolean }>({ field: 'createdAt', descending: true });
  const scoped = transactions.filter(transaction => invoices.some(invoice => invoice.id === transaction.invoiceId && invoice.profileId === transaction.profileId));
  const totalPaid = scoped.filter(transaction => transaction.status === 'SUCCESS').reduce((sum, transaction) => sum + transaction.amount, 0);
  const remaining = invoices.filter(invoice => invoice.status === 'UNPAID').reduce((sum, invoice) => sum + invoice.total, 0);
  const term = query.trim().toLocaleLowerCase('vi-VN');
  const filtered = scoped.filter(transaction => {
    const invoice = invoices.find(item => item.id === transaction.invoiceId);
    return (status === 'ALL' || transaction.status === status) && (method === 'ALL' || transaction.method === method) && `${transaction.reference} ${invoice?.code ?? ''} ${invoice?.facility ?? ''} ${invoice?.lines.map(line => line.name).join(' ') ?? ''}`.toLocaleLowerCase('vi-VN').includes(term);
  }).sort((a, b) => {
    const difference = sort.field === 'amount' ? a.amount - b.amount : Date.parse(a.createdAt) - Date.parse(b.createdAt);
    return (sort.descending ? -difference : difference) || a.id.localeCompare(b.id);
  });
  const page = paginationModel(filtered.length, pageIndex, pageSize);
  function sortState(field: 'createdAt' | 'amount'): 'ascending' | 'descending' | 'none' {
    if (sort.field !== field) return 'none';
    if (sort.descending) return 'descending';
    return 'ascending';
  }
  function sortBy(field: 'createdAt' | 'amount') { setPageIndex(0); setSort(previous => ({ field, descending: previous.field === field ? !previous.descending : true })); }

  return <section data-payment-history aria-label="Lịch sử thanh toán" className="min-w-0 space-y-4 bg-white">
    <h2 className="sr-only">Lịch sử thanh toán</h2>
    <div className="grid gap-3 md:grid-cols-2">
      <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Wallet aria-hidden="true" className="size-5" /></span><div className="min-w-0"><p className="text-sm font-medium text-ink-muted">Tổng tiền đã thanh toán</p><p data-total-paid className="text-xl font-bold text-emerald-700 tabular-nums">{money(totalPaid)}</p></div></div>
      <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-rose-50 text-rose-700"><CircleDollarSign aria-hidden="true" className="size-5" /></span><div className="min-w-0"><p className="text-sm font-medium text-ink-muted">Số tiền còn phải trả</p><p data-total-remaining className="text-xl font-bold text-rose-700 tabular-nums">{money(remaining)}</p></div></div>
    </div>
    <p className="flex gap-2.5 rounded-lg border border-tint-border bg-tint px-4 py-3 text-sm leading-6 text-ink"><Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />Chỉ giao dịch thành công được cộng vào tổng tiền đã thanh toán và có biên lai hoặc xác nhận. Giao dịch đang chờ chưa được ghi nhận đã trả; kiểm tra trạng thái trước khi tạo giao dịch khác.</p>
    <div className="flex flex-wrap items-center gap-2">
      <AutoSearchBar aria-label="Tìm giao dịch" placeholder="Tìm mã giao dịch, hóa đơn, nội dung…" className="min-w-56 flex-1"
        value={searchInput} appliedValue={query} onValueChange={setSearchInput} onSearch={value => { setQuery(value); setPageIndex(0); }} />
      <AdminAdvancedFilters activeCount={(status === 'ALL' ? 0 : 1) + (method === 'ALL' ? 0 : 1)} onReset={() => { setPageIndex(0); setStatus('ALL'); setMethod('ALL'); }}>
        <AdminListFilter floatingResults stackedLabel allValue="ALL" label="Trạng thái" value={status}
          options={statuses.map(item => ({ value: item.id, label: item.label }))}
          onChange={value => { setStatus(value); setPageIndex(0); }} />
        <AdminListFilter floatingResults stackedLabel allValue="ALL" label="Hình thức thanh toán" value={method}
          options={[{value:'ALL',label:'Tất cả hình thức'},...Object.entries(methodLabels).map(([value,label])=>({value,label}))]}
          onChange={value => { setMethod(value); setPageIndex(0); }} />
      </AdminAdvancedFilters>
      {onReload && <button type="button" onClick={onReload} className={control}><RotateCw aria-hidden="true" className="size-4" />Tải lại</button>}
    </div>
    {filtered.length ? <><AdminTable className="rounded-lg border border-slate-200" stickyActions label="Bảng lịch sử thanh toán" visibleRows={5.5}>
      <table className="w-full min-w-[1140px] table-fixed text-left text-sm font-medium text-slate-800">
        <caption className="sr-only">Các giao dịch thanh toán của {profileName}</caption>
        <AdminTableColumns widths={[210, 250, 125, 105, 130, 115, 115, 90]} />
        <thead className="text-xs">
          <tr>
            <th scope="col" className={heading}>Mã GD</th>
            <th scope="col" className={heading}>Hóa đơn</th>
            <th scope="col" aria-sort={sortState('amount')} className={`${heading} text-right`}><button type="button" onClick={() => sortBy('amount')} className={sortButton}>Số tiền<ArrowDownUp aria-hidden="true" className="size-3" /></button></th>
            <th scope="col" className={heading}>Hình thức</th>
            <th scope="col" className={heading}>Trạng thái</th>
            <th scope="col" aria-sort={sortState('createdAt')} className={heading}><button type="button" onClick={() => sortBy('createdAt')} className={sortButton}>Thực hiện<ArrowDownUp aria-hidden="true" className="size-3" /></button></th>
            <th scope="col" className={heading}>Hoàn thành</th>
            <th scope="col" className={`${heading} px-2 text-center`}>Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">{filtered.slice(page.pageIndex * pageSize, page.to).map(transaction => {
          const invoice = invoices.find(item => item.id === transaction.invoiceId)!;
          let createdAt = '-';
          if (transaction.createdAt) createdAt = paymentDate(transaction.createdAt);
          let paidAt = '-';
          if (transaction.paidAt) paidAt = paymentDate(transaction.paidAt);
          let action = <span aria-label="Chưa có biên lai" className="text-slate-500">-</span>;
          if (transaction.status === 'SUCCESS') {
            action = <AdminTableAction label={`Xem xác nhận ${transaction.reference}`} tooltip="Xem biên lai" tone="primary" icon={<FileCheck2 />} onClick={() => onReceipt(transaction.id)} />;
          }
          return <tr key={transaction.id} data-transaction-id={transaction.id} className="transition-colors hover:bg-slate-50 focus-within:bg-tint">
            <td className={cell}><AdminTableText text={transaction.reference} lines={1} /></td>
            <td className={`${cell} wrap-anywhere`}><p className="font-bold text-ink">{invoice.code}</p><p className="mt-0.5 text-xs text-ink-muted">{invoice.facility}</p></td>
            <td className={`${cell} text-right font-bold whitespace-nowrap tabular-nums`}>{money(transaction.amount)}</td>
            <td className={cell}>{methodLabels[transaction.method]}</td>
            <td className={cell}><StatusBadge tone={transactionTones[transaction.status]}>{statusLabels[transaction.status]}</StatusBadge></td>
            <td className={`${cell} tabular-nums`}>{createdAt}</td>
            <td className={`${cell} tabular-nums`}>{paidAt}</td>
            <td className="px-2 py-4 text-center align-middle">{action}</td>
          </tr>;
        })}</tbody>
      </table>
    </AdminTable>
    <DataTablePagination ariaLabel="Phân trang lịch sử thanh toán" recordLabel="giao dịch" totalRecords={filtered.length}
      pageIndex={page.pageIndex} pageSize={pageSize} onPageChange={setPageIndex}
      onPageSizeChange={size => { setPageSize(size); setPageIndex(0); }} />
    </> : <div role="status" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-tint text-primary"><ReceiptText aria-hidden="true" className="size-8" /></span>
      <p className="text-lg font-bold text-ink">{scoped.length ? 'Không có giao dịch phù hợp.' : 'Chưa có giao dịch thanh toán.'}</p>
    </div>}
  </section>;
}
