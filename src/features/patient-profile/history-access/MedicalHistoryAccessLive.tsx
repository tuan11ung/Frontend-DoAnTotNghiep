'use client';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { useEffect, useRef, useState } from 'react';
import { Building2, Info, ShieldCheck, ShieldOff, Stethoscope } from 'lucide-react';
import { getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { Modal } from '@/src/shared/components/Modal';
import { StatusBadge, type StatusBadgeTone } from '@/src/shared/components/StatusBadge';
import { accountRequest } from '../profile-api';
import { loadHistoryAccess, type Access, type Grant } from './load-history-access';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { paginationModel } from '@/src/shared/components/pagination/pagination-model';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { HistoryAccessLogItem } from './HistoryAccessLogItem';

type HistoryTab = 'grants' | 'logs';

/** Trạng thái hiển thị của một quyền: ca đã đóng thì quyền tự kết thúc, ca đang mở thì xét cờ thu hồi. */
function grantState(grant: Grant): { label: string; tone: StatusBadgeTone } {
  if (grant.status !== 'IN_PROGRESS') return { label: 'Đã kết thúc', tone: 'neutral' };
  if (grant.revoked) return { label: 'Đã thu hồi', tone: 'warning' };
  return { label: 'Bác sĩ đang được xem', tone: 'success' };
}

/** Ca đang điều trị (có thể thao tác) xếp lên trước, phần còn lại giữ thứ tự từ máy chủ. */
function sortGrants(grants: Grant[]): Grant[] {
  const active = grants.filter(grant => grant.status === 'IN_PROGRESS');
  const closed = grants.filter(grant => grant.status !== 'IN_PROGRESS');
  return [...active, ...closed];
}

export function MedicalHistoryAccessLive({ patientId }: { patientId: number }) {
  const [data, setData] = useState<Access | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [tab, setTab] = useState<HistoryTab>('grants');
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<Grant | null>(null);
  const lock = useRef(false);
  const [grantPage, setGrantPage] = useState(0);
  const [grantPageSize, setGrantPageSize] = useState(5);
  const [logPage, setLogPage] = useState(0);
  const [logPageSize, setLogPageSize] = useState(5);

  useEffect(() => {
    const controller = new AbortController();
    const session = getStoredAuthSession();
    if (!session) return;
    loadHistoryAccess(patientId, session.accessToken, controller.signal)
      .then(value => { if (!controller.signal.aborted) { setData(value as Access); setError(''); } })
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Không thể tải quyền bệnh sử.'); });
    return () => controller.abort();
  }, [patientId, revision]);

  const grants = data ? sortGrants(data.grants) : [];
  const logs = data ? data.logs : [];
  const grantPagination = paginationModel(grants.length, grantPage, grantPageSize);
  const logPagination = paginationModel(logs.length, logPage, logPageSize);
  const visibleGrants = grants.slice(grantPagination.pageIndex * grantPageSize, (grantPagination.pageIndex + 1) * grantPageSize);
  const visibleLogs = logs.slice(logPagination.pageIndex * logPageSize, (logPagination.pageIndex + 1) * logPageSize);
  const activeCount = grants.filter(grant => grant.status === 'IN_PROGRESS' && !grant.revoked).length;

  async function change() {
    const session = getStoredAuthSession();
    if (!selected || !session || lock.current) return;
    lock.current = true; setBusy(true); setActionError('');
    try {
      await accountRequest('history-access/change', session.accessToken, { patientId, encounterId: selected.encounterId, revoked: !selected.revoked });
      setNotice(selected.revoked ? 'Đã mở lại quyền xem bệnh sử cho ca đang điều trị.' : 'Đã thu hồi quyền xem bệnh sử của ca này.');
      setSelected(null);
      setRevision(value => value + 1);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Không thể thay đổi quyền.');
    } finally {
      lock.current = false; setBusy(false);
    }
  }

  let tabItems: { id: HistoryTab; label: string; count?: number }[] = [
    { id: 'grants', label: 'Quyền theo lượt khám' },
    { id: 'logs', label: 'Nhật ký đọc hồ sơ' },
  ];
  if (data) {
    tabItems = [
      { id: 'grants', label: 'Quyền theo lượt khám', count: grants.length },
      { id: 'logs', label: 'Nhật ký đọc hồ sơ', count: logs.length },
    ];
  }

  return <div className="space-y-4 text-sm">
    <div className="border-b border-slate-200">
      <UnderlineTabs compact ariaLabel="Nội dung quyền truy cập bệnh sử" items={tabItems} current={tab} onSelect={setTab} />
    </div>
    <p className="flex gap-2.5 rounded-lg border border-tint-border bg-tint px-4 py-3 text-sm leading-6 text-ink"><Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
      Bác sĩ đang điều trị cho bạn được xem các ca khám cũ. Bạn có thể thu hồi quyền này bất cứ lúc nào trong lúc khám; thông tin của ca hiện tại vẫn được dùng để khám. Quyền tự kết thúc khi ca khám đóng.</p>
    <ToastMessage message={notice} onDismiss={() => setNotice('')} />
    <ToastMessage message={actionError} tone="error" durationMs={6000} onDismiss={() => setActionError('')} />

    {error && <div className="rounded-lg border border-rose-200 bg-white p-8 text-center">
      <p role="alert" className="text-sm text-rose-700">{error}</p>
      <button type="button" className="mt-3 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-pressed" onClick={() => { setError(''); setRevision(value => value + 1); }}>Thử lại</button>
    </div>}
    {!data && !error && <GrantSkeleton />}

    {tab === 'grants' && data && <section aria-label="Quyền theo lượt khám" className="@container min-w-0">
      {activeCount > 0 && <p className="flex items-center gap-2.5 pb-2 text-sm text-ink"><span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-600" /><span><strong className="font-bold text-navy tabular-nums">{activeCount}</strong> quyền đang mở</span></p>}
      <ul className="divide-y divide-slate-200">{visibleGrants.map(grant => <GrantRow key={grant.encounterId} grant={grant} busy={busy} onToggle={() => setSelected(grant)} />)}</ul>
      {grants.length === 0 && <EmptyState title="Chưa có lượt khám nào cấp quyền xem bệnh sử" />}
      {grants.length > grantPageSize && <DataTablePagination pageIndex={grantPagination.pageIndex} pageSize={grantPageSize} totalRecords={grants.length} pageSizeOptions={[5, 10, 20]}
        ariaLabel="Phân trang quyền theo lượt khám" recordLabel="lượt khám" disabled={busy}
        onPageChange={setGrantPage} onPageSizeChange={size => { setGrantPageSize(size); setGrantPage(0); }} />}
    </section>}

    {tab === 'logs' && data && <section aria-label="Nhật ký đọc hồ sơ" className="@container min-w-0">
      <ol className="divide-y divide-slate-200">{visibleLogs.map(log => <HistoryAccessLogItem key={log.id} log={log} />)}</ol>
      {logs.length === 0 && <EmptyState title="Chưa có nhật ký đọc hồ sơ" />}
      {logs.length > 0 && <DataTablePagination pageIndex={logPagination.pageIndex} pageSize={logPageSize} totalRecords={logs.length} pageSizeOptions={[5, 10, 20]}
        ariaLabel="Phân trang nhật ký đọc hồ sơ" disabled={busy}
        onPageChange={setLogPage} onPageSizeChange={size => { setLogPageSize(size); setLogPage(0); }} />}
    </section>}

    <Modal open={selected !== null} onClose={() => { if (!busy) setSelected(null); }} aria-label={selected && selected.revoked ? 'Mở lại quyền bệnh sử' : 'Thu hồi quyền bệnh sử'} size="md" dismissible={!busy}>
      {selected && <div className="space-y-4 p-6">
        <h3 className="text-lg font-bold text-slate-900">{selected.revoked ? 'Mở lại quyền xem bệnh sử?' : 'Thu hồi quyền xem bệnh sử?'}</h3>
        <p className="text-sm leading-7 text-slate-600">
          Bác sĩ <strong className="font-semibold text-slate-800">{selected.doctorName}</strong> {selected.revoked ? 'sẽ xem lại được' : 'sẽ không xem được'} các ca khám cũ của bạn trong lượt khám {selected.encounterCode}.
          {!selected.revoked && ' Bạn có thể mở lại quyền khi ca khám vẫn đang diễn ra.'}
        </p>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" disabled={busy} onClick={() => setSelected(null)}
            className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:opacity-50">Hủy</button>
          <button type="button" disabled={busy} onClick={() => void change()}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 ${selected.revoked ? 'bg-primary hover:bg-primary-pressed focus-visible:outline-primary-pressed' : 'bg-rose-600 hover:bg-rose-700 focus-visible:outline-rose-600'}`}>
            {selected.revoked ? <ShieldCheck aria-hidden="true" className="size-4" /> : <ShieldOff aria-hidden="true" className="size-4" />}
            {busy ? 'Đang lưu…' : selected.revoked ? 'Mở lại quyền' : 'Thu hồi quyền'}
          </button>
        </div>
      </div>}
    </Modal>
  </div>;
}

function GrantRow({ grant, busy, onToggle }: { grant: Grant; busy: boolean; onToggle: () => void }) {
  const state = grantState(grant);
  const canChange = grant.status === 'IN_PROGRESS';
  let action = null;
  if (canChange && grant.revoked) {
    action = <button type="button" disabled={busy} onClick={onToggle}
      className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-tint-border bg-white px-3.5 text-sm font-semibold text-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:opacity-50">
      <ShieldCheck aria-hidden="true" className="size-4" />Mở lại quyền</button>;
  } else if (canChange) {
    action = <button type="button" disabled={busy} onClick={onToggle}
      className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-rose-200 bg-white px-3.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600 disabled:opacity-50">
      <ShieldOff aria-hidden="true" className="size-4" />Thu hồi quyền</button>;
  }

  return <li className="flex flex-col gap-3 py-4 [overflow-wrap:anywhere] @min-[36rem]:flex-row @min-[36rem]:items-center">
    <span aria-hidden="true" className="hidden size-11 shrink-0 place-items-center rounded-lg border border-tint-border bg-tint text-primary @min-[36rem]:grid"><Stethoscope className="size-5" /></span>
    <div className="min-w-0 flex-1">
      <p className="text-base font-bold leading-6 text-ink">{grant.doctorName || 'Chưa cập nhật bác sĩ'}</p>
      <p className="mt-1 flex items-start gap-1.5 text-sm leading-6 text-ink-muted"><Building2 aria-hidden="true" className="mt-1 size-3.5 shrink-0" />{grant.hospitalName || 'Chưa cập nhật cơ sở'}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">Lượt khám: <span className="font-medium text-slate-600">{grant.encounterCode}</span></p>
    </div>
    <div className="flex flex-wrap items-center gap-3 @min-[36rem]:justify-end">
      <StatusBadge tone={state.tone}>{state.label}</StatusBadge>
      {action}
    </div>
  </li>;
}

function EmptyState({ title }: { title: string }) {
  return <div className="p-6 text-center sm:p-12">
    <span aria-hidden="true" className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-tint text-primary"><ShieldCheck className="size-8" /></span>
    <h2 className="text-lg font-bold text-ink">{title}</h2>
  </div>;
}

function GrantSkeleton() {
  return <div aria-hidden="true" className="divide-y divide-slate-200 motion-safe:animate-pulse">
    {[0, 1].map(item => <div key={item} className="space-y-2 py-5"><div className="h-4 w-48 rounded bg-slate-100" /><div className="h-3 w-64 max-w-full rounded bg-slate-100" /></div>)}
  </div>;
}
