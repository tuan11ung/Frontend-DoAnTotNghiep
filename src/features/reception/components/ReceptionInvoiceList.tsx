'use client';

import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';

import { useCallback, useEffect, useState } from 'react';
import { Eye, ReceiptText, RefreshCw } from 'lucide-react';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { formatDisplayDateTime } from '@/src/shared/utils/date-format';
import type { ApiPage } from '@/src/shared/lib/clinical-api';
import { money } from '@/src/features/patient-payments/payment.types';
import type { ReceptionInvoice } from '../api/reception-api';
import { useReceptionData } from '../ReceptionDataProvider';
import { ReceptionAdvancedFilters } from './ReceptionAdvancedFilters';
import { receptionError } from './reception-ui';

import { ReceptionInvoiceStatus } from './ReceptionInvoiceStatus';

const statuses = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'UNPAID', label: 'Chưa thanh toán' },
  { value: 'PAID', label: 'Đã thanh toán' },
  { value: 'CANCELLED', label: 'Đã hủy' },
] as const;

type Result = { key: string; data?: ApiPage<ReceptionInvoice>; error?: string };

export function ReceptionInvoiceList({ initialKeyword, revision, busy, selectedId, onSelect }: {
  initialKeyword: string;
  revision: number;
  busy: boolean;
  selectedId?: number;
  onSelect: (invoiceId: number) => void;
}) {
  const { api } = useReceptionData();
  const [query, setQuery] = useState(initialKeyword);
  const [keyword, setKeyword] = useState(initialKeyword);
  const [status, setStatus] = useState<ReceptionInvoice['status'] | ''>('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const key = JSON.stringify([keyword, status, page, size, revision, refresh]);
  const current = result?.key === key ? result : null;
  const loading = current === null;
  const data = current?.data;
  const columnCount = 6;

  useEffect(() => {
    const controller = new AbortController();
    api.invoices(keyword, page, { size, status: status || undefined, signal: controller.signal })
      .then(data => {
        if (controller.signal.aborted) return;
        if (page > 0 && page >= Math.max(1, data.totalPages)) { setPage(0); return; }
        setResult({ key, data });
      })
      .catch(error => { if (!controller.signal.aborted) setResult({ key, error: receptionError(error) }); });
    return () => controller.abort();
  }, [api, keyword, page, size, status, key]);

  const search = useCallback((nextKeyword: string) => {
    setKeyword(nextKeyword);
    setPage(0);
  }, []);

  return <AdminListPanel title="Danh sách hóa đơn" headingLevel="h1" headingId="reception-invoice-list-title" aria-label="Tra cứu hóa đơn" className="reception-surface overflow-visible"
    icon={<ReceiptText className="size-5" />}
    actions={<button type="button" disabled={busy || loading} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50" onClick={() => setRefresh(value => value + 1)}>
      <RefreshCw aria-hidden="true" className="size-4" />Làm mới danh sách
    </button>}
    headerContent={<AdminListToolbar compact className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0" disabled={busy}>
        <AutoSearchBar
          aria-label="Tìm kiếm hóa đơn"
          placeholder="Tìm theo mã hóa đơn, mã lịch hẹn hoặc mã lượt khám"
          className="min-w-0 flex-1"
          value={query}
          appliedValue={keyword}
          onValueChange={setQuery}
          onSearch={search}
          disabled={busy}
          maxLength={100}
        />
        <ReceptionAdvancedFilters disabled={busy} activeCount={status ? 1 : 0} onReset={() => { setStatus(''); setPage(0); }}>
        <AdminListFilter floatingResults stackedLabel label="Trạng thái hóa đơn" value={status} options={statuses} disabled={busy}
          onChange={value => { setStatus(value); setPage(0); }} />
        </ReceptionAdvancedFilters>
    </AdminListToolbar>}>
    {current?.error && <div role="alert" className="space-y-2 p-5 text-sm text-rose-700"><p>{current.error}</p><button type="button" disabled={busy} className="font-semibold underline" onClick={() => setRefresh(value => value + 1)}>Thử tải lại</button></div>}
    <AdminTable stickyActions label="Bảng hóa đơn của cơ sở" maxHeight="min(50dvh, 32rem)" className="lg:min-h-32 lg:max-h-none!" aria-busy={loading}>
      <table className="w-full min-w-[1010px] text-left text-sm">
        <AdminTableColumns fixedLastColumn widths={[190, 188, 145, 138, 183, 166]} />
        <thead className="text-xs text-slate-500"><tr>
          <th scope="col" className="px-5 py-3 font-semibold">Hóa đơn</th>
          <th scope="col" className="min-w-44 px-4 py-3 font-semibold">Bệnh nhân</th>
          <th scope="col" className="px-4 py-3 font-semibold">Trạng thái</th>
          <th scope="col" className="px-4 py-3 text-right font-semibold whitespace-nowrap">Bệnh nhân chi trả</th>
          <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Thời gian tạo hóa đơn</th>
          <th scope="col" className="px-5 py-3 text-right font-semibold">Thao tác</th>
        </tr></thead>
        <tbody className="divide-y divide-slate-100">
          {loading && <tr><td colSpan={columnCount} className="px-5 py-10 text-center text-slate-500"><span role="status">Đang tải hóa đơn…</span></td></tr>}
          {!loading && !current?.error && !data?.content.length && <tr><td colSpan={columnCount} className="px-5 py-10 text-center text-slate-500"><span role="status">Không tìm thấy hóa đơn phù hợp. Vui lòng kiểm tra lại mã hoặc bộ lọc trạng thái.</span></td></tr>}
          {data?.content.map(invoice => <AdminDetailRow title={`Chi tiết hóa đơn ${invoice.invoiceCode}`} disabled={busy || loading} onOpen={() => onSelect(invoice.id)} key={invoice.id} className={selectedId === invoice.id ? 'bg-blue-50' : 'hover:bg-slate-50'}>
            <td className="px-5 py-4"><p className="font-semibold text-slate-900">{invoice.invoiceCode}</p><p className="mt-1 text-xs text-slate-500">{invoice.kindLabel ?? 'Viện phí'}</p></td>
            <td className="min-w-44 max-w-64 px-4 py-4 [overflow-wrap:anywhere]">
              <p className="font-semibold text-slate-900">{invoice.patientName?.trim() || '-'}</p>
              {invoice.patientCode && <p className="mt-1 text-xs text-slate-500">{invoice.patientCode}</p>}
            </td>
            <td className="px-4 py-4"><ReceptionInvoiceStatus invoice={invoice} /></td>
            <td className="px-4 py-4 text-right font-semibold whitespace-nowrap tabular-nums">{invoice.totalAmount == null ? '-' : money(invoice.totalAmount)}</td>
            <td className="px-4 py-4 whitespace-nowrap tabular-nums text-slate-600">{invoice.createdAt ? formatDisplayDateTime(invoice.createdAt) : '-'}</td>
            <td className="px-5 py-4 text-right">
              <AdminTableAction label="Xem chi tiết" id={`reception-invoice-open-${invoice.id}`} icon={<Eye />}  disabled={busy} aria-haspopup="dialog" onClick={() => onSelect(invoice.id)} />
            </td>
          </AdminDetailRow>)}
        </tbody>
      </table>
    </AdminTable>
    {data && <DataTablePagination pageIndex={page} pageSize={size} totalRecords={data.totalElements} disabled={busy || loading} onPageChange={setPage} onPageSizeChange={value => { setSize(value); setPage(0); }} recordLabel="hóa đơn" ariaLabel="Phân trang hóa đơn" className="rounded-b-2xl" />}
  </AdminListPanel>;
}
