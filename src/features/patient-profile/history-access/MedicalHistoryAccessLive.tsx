'use client';
import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import { formatDisplayDateTime } from '@/src/shared/utils/date-format';
import { loadHistoryAccess, type View } from './load-history-access';
import { HistoryAccessLogItem } from './HistoryAccessLogItem';

/** Gom các lần đọc theo ngày, giữ nguyên thứ tự máy chủ trả về. */
function groupByDay(logs: View[]) {
  const days: { date: string; entries: { log: View; time: string }[] }[] = [];
  for (const log of logs) {
    const parts = formatDisplayDateTime(log.viewedAt, true).split(' ');
    let date = 'Chưa cập nhật ngày';
    let time = '-';
    if (parts.length === 2) {
      date = parts[0];
      time = parts[1];
    }
    let day = days.find(item => item.date === date);
    if (!day) {
      day = { date, entries: [] };
      days.push(day);
    }
    day.entries.push({ log, time });
  }
  return days;
}

export function MedicalHistoryAccessLive({ patientId }: { patientId: number }) {
  const [logs, setLogs] = useState<View[] | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    const controller = new AbortController();
    const session = getStoredAuthSession();
    if (!session) return;
    loadHistoryAccess(patientId, session.accessToken, controller.signal)
      .then(value => { if (!controller.signal.aborted) { setLogs(value); setError(''); } })
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Không thể tải nhật ký truy cập.'); });
    return () => controller.abort();
  }, [patientId, revision]);

  function retry() {
    setError('');
    setRevision(value => value + 1);
  }

  if (error) return <div className="flex flex-wrap items-center gap-3 p-4 sm:px-6">
    <p role="alert" className="text-sm text-rose-800">{error}</p>
    <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-navy bg-white px-4 text-sm font-bold text-navy hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy" onClick={retry}>Thử lại</button>
  </div>;
  if (!logs) return <p role="status" className="p-4 text-sm text-ink-muted sm:px-6">Đang tải nhật ký truy cập…</p>;
  if (logs.length === 0) return <div role="status" className="flex flex-col items-center gap-3 px-4 py-12 text-center">
    <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-tint text-primary"><ShieldCheck className="size-7" /></span>
    <p className="text-base font-medium text-ink-muted">Chưa có ai đọc hồ sơ này.</p>
  </div>;

  const pagination = paginationModel(logs.length, page, pageSize);
  const days = groupByDay(logs.slice(pagination.pageIndex * pageSize, (pagination.pageIndex + 1) * pageSize));

  return <>
    {days.map(day => <section key={day.date} aria-label={`Ngày ${day.date}`} className="border-b border-slate-200">
      <h3 className="bg-slate-50 px-4 py-2 text-sm font-bold text-ink tabular-nums sm:px-6">{day.date}</h3>
      <ol className="divide-y divide-slate-100">{day.entries.map(entry => <HistoryAccessLogItem key={entry.log.id} log={entry.log} time={entry.time} />)}</ol>
    </section>)}
    <div className="px-4 py-3 sm:px-6">
      <DataTablePagination pageIndex={pagination.pageIndex} pageSize={pageSize} totalRecords={logs.length} pageSizeOptions={[5, 10, 20]}
        ariaLabel="Phân trang nhật ký truy cập" recordLabel="lần truy cập"
        onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(0); }} />
    </div>
  </>;
}
