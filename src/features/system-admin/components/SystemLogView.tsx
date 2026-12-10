'use client';

import { AdminListLoadError } from '@/src/shared/components/admin-table/AdminListLoadError';
import { AdminAdvancedFilters } from '@/src/shared/components/admin-table/AdminAdvancedFilters';
import { AdminListFilter } from '@/src/shared/components/admin-table/AdminListFilter';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';

import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';

import { formatDisplayDateTime } from '@/src/shared/utils/date-format';

import { useCallback, useState } from 'react';
import { ClipboardList, Search, ShieldAlert } from 'lucide-react';
import type { SystemLogFilters } from '../api/system-admin-api';
import type { SystemLogEventType, SystemLogItem } from '../types';
import { AdminListPanel, AdminListToolbar } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable as ScrollableTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminTableText } from '@/src/shared/components/admin-table/AdminTableText';
import { SystemPagination } from './SystemPagination';

interface SystemLogViewProps {
  initialFilters?: SystemLogFilters;
  items: SystemLogItem[];
  loading: boolean;
  failure?: { message: string; retry: () => void };
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  onExport: (filters: SystemLogFilters) => Promise<void>;
  onPageChange: (page: number) => Promise<void>;
  onPageSizeChange: (size: number) => Promise<void>;
  onSearch: (filters: SystemLogFilters) => Promise<void>;
}

const EVENT_OPTIONS: Array<{ value: SystemLogEventType; label: string }> = [
  { value: 'RECORD_ACCESSED', label: 'Truy cập hồ sơ' },
  { value: 'RECORD_ACCESS_DENIED', label: 'Từ chối truy cập hồ sơ' },
  { value: 'ENCOUNTER_VIEWED', label: 'Xem lượt khám' },
  { value: 'CLS_RESULT_VIEWED', label: 'Xem kết quả CLS' },
  { value: 'NOTABLE_RECORD_ACCESSED', label: 'Xem phiên đáng chú ý' },
];

const inputClass = 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 mc-control-text text-slate-700 hover:enabled:border-slate-400 focus-visible:outline-2 focus-visible:outline-primary-pressed';

export function SystemLogView({ initialFilters = {}, items, loading, failure, page, size, totalElements, totalPages, onPageChange, onPageSizeChange, onSearch }: SystemLogViewProps) {
  const [dateError, setDateError] = useState('');
  const [filters, setFilters] = useState<SystemLogFilters>(initialFilters);
  const [encounter, setEncounter] = useState(initialFilters.encounterId == null ? '' : String(initialFilters.encounterId));
  const [account, setAccount] = useState(initialFilters.accountId == null ? '' : String(initialFilters.accountId));
  const [appliedEncounter, setAppliedEncounter] = useState(encounter);
  const [appliedAccount, setAppliedAccount] = useState(account);
  const [from, setFrom] = useState(initialFilters.loggedFrom ? formatDisplayDate(initialFilters.loggedFrom) : '');
  const [to, setTo] = useState(initialFilters.loggedTo ? formatDisplayDate(initialFilters.loggedTo) : '');
  const apply = useCallback((next: SystemLogFilters) => { setFilters(next); void onSearch(next); }, [onSearch]);
  const searchEncounter = useCallback((next: string) => {
    if (next && (!/^\d+$/.test(next) || Number(next) < 1)) return;
    setAppliedEncounter(next); apply({ ...filters, encounterId: next ? Number(next) : undefined });
  }, [filters, apply]);
  const searchAccount = useCallback((next: string) => {
    if (next && (!/^\d+$/.test(next) || Number(next) < 1)) return;
    setAppliedAccount(next); apply({ ...filters, accountId: next ? Number(next) : undefined });
  }, [filters, apply]);
  function changeDates(nextFrom: string, nextTo: string) {
    setFrom(nextFrom); setTo(nextTo);
    const fromIso = dateInputIso(nextFrom), toIso = dateInputIso(nextTo);
    if ((nextFrom && !fromIso) || (nextTo && !toIso)) { setDateError('Nhập ngày hợp lệ theo định dạng DD/MM/YYYY.'); return; }
    if (fromIso && toIso && fromIso > toIso) { setDateError('Ngày kết thúc phải từ ngày bắt đầu trở đi.'); return; }
    setDateError('');
    apply({ ...filters, loggedFrom: fromIso ? new Date(`${fromIso}T00:00:00`).toISOString() : undefined, loggedTo: toIso ? new Date(`${toIso}T23:59:59.999`).toISOString() : undefined });
  }

  return (
    <AdminListPanel appointmentListLayout headingLevel="h1" title="Nhật ký hệ thống"
      description="Giám sát hoạt động truy cập dữ liệu y khoa phục vụ kiểm tra."
      icon={<ClipboardList className="size-5" />}
      headerContent={<AdminListToolbar compact disabled={loading} className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0">
        <div className="min-w-0 flex-1 basis-44"><AutoSearchBar aria-label="ID lượt khám" placeholder="ID lượt khám" value={encounter} appliedValue={appliedEncounter} onValueChange={setEncounter} onSearch={searchEncounter} inputMode="numeric" disabled={loading} aria-describedby={encounter && (!/^\d+$/.test(encounter) || Number(encounter) < 1) ? 'log-encounter-error' : undefined} />
          {encounter && (!/^\d+$/.test(encounter) || Number(encounter) < 1) && <p id="log-encounter-error" className="mt-1 mc-caption text-red-700">Nhập ID là số nguyên dương.</p>}</div>
        <div className="min-w-0 flex-1 basis-44"><AutoSearchBar aria-label="ID tài khoản" placeholder="ID tài khoản" value={account} appliedValue={appliedAccount} onValueChange={setAccount} onSearch={searchAccount} inputMode="numeric" disabled={loading} aria-describedby={account && (!/^\d+$/.test(account) || Number(account) < 1) ? 'log-account-error' : undefined} />
          {account && (!/^\d+$/.test(account) || Number(account) < 1) && <p id="log-account-error" className="mt-1 mc-caption text-red-700">Nhập ID là số nguyên dương.</p>}</div>
        <AdminAdvancedFilters disabled={loading} activeCount={[filters.eventType, filters.loggedFrom, filters.loggedTo].filter(Boolean).length}
          onReset={() => { setFrom(''); setTo(''); setDateError(''); apply({ ...filters, eventType: undefined, loggedFrom: undefined, loggedTo: undefined }); }}>
        <AdminListFilter stackedLabel floatingResults label="Loại sự kiện" value={filters.eventType ?? ''} options={[{value: '', label: 'Tất cả sự kiện'}, ...EVENT_OPTIONS]}
          onChange={eventType => apply({ ...filters, eventType: eventType as SystemLogEventType || undefined })} />
        <div className="min-w-0 flex-1 basis-40"><label htmlFor="system-log-from" className="mb-1 block mc-form-label font-semibold">Từ ngày</label><DateInput id="system-log-from" required={false} className={inputClass + ' pr-11'} value={from} onChange={value => changeDates(value, to)} invalid={Boolean(from && !dateInputIso(from))} describedBy={dateError ? 'system-log-date-error' : undefined} /></div>
        <div className="min-w-0 flex-1 basis-40"><label htmlFor="system-log-to" className="mb-1 block mc-form-label font-semibold">Đến ngày</label><DateInput id="system-log-to" required={false} className={inputClass + ' pr-11'} value={to} onChange={value => changeDates(from, value)} invalid={Boolean(dateError)} describedBy={dateError ? 'system-log-date-error' : undefined} /></div>
        {dateError && <p id="system-log-date-error" role="alert" className="basis-full mc-caption text-red-700">{dateError}</p>}
        </AdminAdvancedFilters>
      </AdminListToolbar>}>

      <ScrollableTable label="Nhật ký hệ thống" maxHeight="none" key={`${page}:${size}`}>
        <table className="w-full text-left text-sm" style={{ minWidth: 1400 }}><AdminTableColumns widths={[200,240,260,180,360,160]} />
          <thead className="bg-slate-50 mc-table-header font-bold uppercase tracking-wider text-slate-600"><tr><th className="px-5 py-3">Thời gian</th><th className="px-4 py-3">Sự kiện</th><th className="px-4 py-3">Tài khoản</th><th className="px-4 py-3">Lượt khám</th><th className="px-4 py-3">Chi tiết</th><th className="px-5 py-3 text-right">Mã log</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {!loading && !failure && items.map((item) => {
              const denied = item.eventType === 'RECORD_ACCESS_DENIED';
              return <AdminDetailRow title={`Chi tiết log #${item.id}`} disabled={loading} fields={[["Thời gian", formatDisplayDateTime(item.loggedDate, true)], ["Sự kiện", item.eventLabel], ["Tài khoản", item.accountName], ["Mã tài khoản", item.accountId], ["Lượt khám", item.encounterId], ["Chi tiết", JSON.stringify(item.detail, null, 2)], ["Mã log", item.id]]} className={denied ? 'bg-rose-50/40' : 'hover:bg-tint/20'} key={item.id}><td className="whitespace-nowrap px-5 py-4 font-medium text-slate-600">{formatDisplayDateTime(item.loggedDate, true)}</td><td className="px-4 py-4"><span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 mc-status-badge font-bold ${denied ? 'bg-rose-100 text-rose-700' : 'bg-tint text-primary'}`}>{denied && <ShieldAlert className="h-3.5 w-3.5" />}{item.eventLabel}</span></td><td className="px-4 py-4"><p className="font-semibold text-slate-800">{item.accountName?.trim() || '-'}</p><p className="mt-1 font-mono mc-caption text-slate-600">{item.accountId ? `#${item.accountId}` : '-'}</p></td><td className="px-4 py-4 font-mono mc-caption text-slate-600">{item.encounterId ? `#${item.encounterId}` : '-'}</td><td className="max-w-md px-4 py-4"><AdminTableText plain text={Object.keys(item.detail).length ? JSON.stringify(item.detail) : null} /></td><td className="px-5 py-4 text-right font-mono mc-caption text-slate-600">#{item.id}</td></AdminDetailRow>;
            })}
          </tbody>
        </table>
        {!loading && !failure && items.length === 0 && <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center"><Search className="h-9 w-9 text-slate-400" /><p className="mt-3 mc-card-heading font-bold text-slate-700">Chưa có nhật ký phù hợp</p><p className="mt-1 mc-body text-slate-600">Thử thay đổi điều kiện lọc và tìm lại.</p></div>}
        {failure && <AdminListLoadError message={failure.message} onRetry={failure.retry} />}
        {loading && <div className="flex min-h-56 items-center justify-center mc-body font-semibold text-slate-600">Đang tải nhật ký...</div>}
      </ScrollableTable>
      <SystemPagination loading={loading || Boolean(failure)} onPageChange={(nextPage) => void onPageChange(nextPage)} onPageSizeChange={(nextSize) => void onPageSizeChange(nextSize)} page={page} size={size} totalElements={totalElements} totalPages={totalPages} />
    </AdminListPanel>
  );
}
