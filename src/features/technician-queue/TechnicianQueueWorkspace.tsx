'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DoorOpen, Info, MapPin, Megaphone, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { CallingPatientModal } from '@/src/features/clinical-queue/components/CallingPatientModal';
import { QueueToolbar } from '@/src/features/clinical-queue/components/QueueToolbar';
import { AdminListPanel } from '@/src/shared/components/admin-table/AdminListPanel';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { StatusBadge } from '@/src/shared/components/StatusBadge';
import { technicianApi, type TechnicianQueueAction } from './api/technician-api';
import { TechnicianOrderList } from './components/TechnicianOrderList';
import { TechnicianServiceSelect } from './components/TechnicianServiceSelect';
import { technicianErrorMessage, useTechnicianAccess, useTechnicianQueue } from './hooks/use-technician-queue';
import type { TechnicianOrderGroup, TechnicianQueueFilters, TechnicianRoom } from './technician-api.types';

const button = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pressed disabled:cursor-not-allowed disabled:opacity-55';
const secondary = `${button} border border-slate-200 bg-white text-slate-700 enabled:hover:bg-slate-50`;
const primary = `${button} bg-primary px-4 text-white enabled:hover:bg-primary-pressed disabled:bg-slate-100 disabled:text-slate-500 disabled:opacity-100`;
const dateClass = 'h-11 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-11 text-sm font-medium text-slate-800 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-primary-pressed';
const tabLabels: Record<TechnicianQueueFilters['status'], string> = {
  ORDERED: 'Đang chờ', CALLED: 'Đang gọi', ABSENT: 'Vắng mặt', IN_PROGRESS: 'Đang thực hiện',
  WAITING_RESULT: 'Chờ kết quả', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã hủy', ACTIVE: 'Đang xử lý', ALL: 'Tất cả',
};
const tabs: TechnicianQueueFilters['status'][] = ['ORDERED', 'ABSENT', 'WAITING_RESULT', 'COMPLETED', 'ALL'];

function groupKey(group: TechnicianOrderGroup) {
  return `${group.encounterId}:${group.roomId}`;
}

function patientHref(group: TechnicianOrderGroup) {
  return `/technician/patients/${group.encounterId}?roomId=${group.roomId}`;
}

/** Lý do chưa gọi được lượt tiếp theo của phòng; chuỗi rỗng nghĩa là gọi được. */
function callBlockedReason(room: TechnicianRoom, ready: boolean, head?: TechnicianOrderGroup) {
  if (!room.active) return 'Phòng tạm ngưng.';
  if (!ready) return 'Chưa tải được lượt tiếp theo.';
  if (!head) return 'Hiện chưa có bệnh nhân đủ điều kiện gọi.';
  if (head.queueStatus === 'CALLED') return 'Hãy xử lý lượt gọi hiện tại.';
  if (head.queueStatus === 'IN_PROGRESS') return 'Hoàn tất thực hiện cho bệnh nhân hiện tại trước khi gọi lượt tiếp theo.';
  if (!head.canCall) return 'Hiện chưa có bệnh nhân đủ điều kiện gọi.';
  return '';
}

export function TechnicianQueueWorkspace() {
  const access = useTechnicianAccess();
  if (access.loading) return <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm shadow-sm" role="status">Đang kiểm tra phiên đăng nhập…</p>;
  if (!access.allowed) return <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
    <ShieldCheck aria-hidden="true" className="mx-auto size-8 text-primary" />
    <h2 className="mt-4 text-base font-bold">{access.session ? 'Tài khoản không có quyền kỹ thuật viên CLS' : 'Đăng nhập để xem hàng chờ CLS'}</h2>
    <Link className={`${secondary} mt-5`} href="/patient/login">Đăng nhập</Link>
  </section>;
  return <TechnicianQueueLive key={access.owner} />;
}

function TechnicianQueueLive() {
  const state = useTechnicianQueue();
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [pending, setPending] = useState<TechnicianQueueAction | null>(null);
  const [calling, setCalling] = useState<TechnicianOrderGroup | null>(null);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [fromText, setFromText] = useState('');
  const [toText, setToText] = useState('');
  const actionLock = useRef(false);
  const queueRef = useRef<HTMLElement>(null);
  const roomStateReady = !state.roomLoading && !state.roomError;
  const roomHeads = new Map(state.roomHeads.map(group => [group.roomId, group]));
  const activePatients = state.roomHeads.filter(group => group.queueStatus === 'IN_PROGRESS');
  const dialogPatient = calling && (state.roomLoading || state.roomError
    ? calling
    : state.roomHeads.find(group => groupKey(group) === groupKey(calling) && group.queueStatus === 'CALLED'));
  const filtered = Boolean(state.filters.keyword || state.filters.serviceId || state.filters.fromDate || state.filters.toDate);

  function closeCall() {
    setCalling(null);
    window.requestAnimationFrame(() => queueRef.current?.focus());
  }

  function resetFilters() {
    setSearchInput('');
    setFromText('');
    setToText('');
    state.resetFilters();
  }

  async function perform(group: TechnicianOrderGroup, kind: TechnicianQueueAction) {
    if (actionLock.current || !group.roomId) return;
    actionLock.current = true;
    setPending(kind);
    setActionError('');
    try {
      const result = await technicianApi.patientAction(kind, group.encounterId, group.roomId);
      if (kind === 'call') setCalling(result);
      if (kind === 'absent' || kind === 'receive') closeCall();
      if (kind === 'return') setNotice(`Đã đưa ${result.patientFullName} trở lại hàng chờ.`);
      state.refresh();
      if (kind === 'receive') router.push(patientHref(result));
    } catch (cause) {
      state.refresh();
      throw cause;
    } finally {
      actionLock.current = false;
      setPending(null);
    }
  }

  function run(group: TechnicianOrderGroup, kind: 'call' | 'return') {
    void perform(group, kind).catch(cause => setActionError(technicianErrorMessage(cause)));
  }

  // Chỉ gửi lên server khi ô ngày để trống hoặc đã đủ DD/MM/YYYY.
  function changeDate(field: 'fromDate' | 'toDate', text: string) {
    if (field === 'fromDate') setFromText(text);
    else setToText(text);
    const iso = dateInputIso(text);
    if (text && !iso) return;
    state.changeFilters({ [field]: iso });
  }

  const nextIds = state.roomHeads.filter(group => {
    const room = state.rooms.find(item => item.id === group.roomId);
    return Boolean(room && !callBlockedReason(room, roomStateReady, group));
  }).map(groupKey);
  const singleRoom = state.rooms.length === 1 ? state.rooms[0] : undefined;
  let blockedReason = '';
  if (singleRoom) {
    blockedReason = callBlockedReason(singleRoom, roomStateReady, roomHeads.get(singleRoom.id));
  }
  const invalidDates = Boolean(state.filters.fromDate && state.filters.toDate && state.filters.fromDate > state.filters.toDate);
  const loadFailed = !state.loading && !state.data && Boolean(state.error) && !invalidDates;
  return <>
    {state.rooms.map(room => {
      const head = roomHeads.get(room.id);
      const occupied = head && (head.queueStatus === 'CALLED' || head.queueStatus === 'IN_PROGRESS');
      let tone: 'neutral' | 'warning' | 'activeCare' | 'success' = 'success';
      let statusText = 'Phòng sẵn sàng';
      if (!room.active) {
        tone = 'neutral';
        statusText = 'Phòng tạm ngưng';
      } else if (!roomStateReady) {
        tone = 'warning';
        statusText = 'Đang cập nhật phòng';
      } else if (occupied) {
        tone = 'activeCare';
        statusText = 'Phòng đang hoạt động';
      }
      return <section key={room.id} aria-label={room.name} className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-tint-border bg-tint text-primary"><DoorOpen className="size-5" /></span>
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-ink-muted">Phòng được phân công</p>
            <h2 className="text-lg leading-snug font-bold text-ink wrap-anywhere">{room.name}</h2>
            {room.location && <p className="flex items-center gap-1.5 text-sm font-medium text-ink-muted"><MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />{room.location}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone={tone}><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{statusText}</StatusBadge>
          {head && head.queueStatus === 'CALLED' && <button className={primary} type="button" disabled={Boolean(pending)} onClick={() => setCalling(head)}>
            <Megaphone aria-hidden="true" className="size-4" /> Mở lượt đang gọi
          </button>}
        </div>
      </section>;
    })}
    {!state.roomLoading && !state.roomError && !state.rooms.length && <p role="status" className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm shadow-sm">Bạn chưa được phân công phòng CLS.</p>}

    {activePatients.length > 0 && <section aria-label="Bệnh nhân đang thực hiện" className="space-y-2.5 rounded-2xl border border-tint-border bg-tint/80 px-5 py-4 shadow-sm">
      <h2 className="text-sm font-bold text-navy">Bệnh nhân đang thực hiện</h2>
      {activePatients.map(group => <div key={groupKey(group)} className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><p className="text-sm font-bold text-slate-900">{group.patientFullName}</p><p className="text-sm text-slate-600">{group.patientCode}{!singleRoom && group.roomName && ` · ${group.roomName}`}</p></div>
        <Link href={patientHref(group)} className={`${secondary} border-tint-border text-primary enabled:hover:bg-tint`}>Mở trang thực hiện</Link>
      </div>)}
    </section>}

    <AdminListPanel
      ref={queueRef}
      tabIndex={-1}
      aria-labelledby="cls-queue-title"
      aria-busy={state.loading || state.refreshing}
      headingId="cls-queue-title"
      title="Danh sách bệnh nhân"
      icon={<Users className="size-5" />}
      titleAction={<button type="button" aria-label="Làm mới hàng chờ" disabled={state.refreshing || Boolean(pending)} onClick={state.refresh}
        className="grid size-9 place-items-center rounded-lg text-slate-600 enabled:hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:opacity-55">
        <RefreshCw aria-hidden="true" className={`size-4 ${state.refreshing ? 'motion-safe:animate-spin' : ''}`} />
      </button>}
      compactHeaderBottom
      headerDivider={false}
      className="flex-none overflow-visible focus-visible:outline-2 focus-visible:outline-primary-pressed"
    >
      <QueueToolbar variant="underline" showPatientFilters={false} filters={tabs} statusLabels={tabLabels} status={state.filters.status} onStatus={status => state.changeFilters({ status })}
        query={state.filters.keyword ?? ''} searchInput={searchInput} onSearchInput={setSearchInput}
        onQuery={keyword => state.changeFilters({ keyword })} />
      <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 sm:px-6">
        <AutoSearchBar aria-label="Tìm bệnh nhân theo tên hoặc mã" placeholder="Tìm tên hoặc mã bệnh nhân…" maxLength={120}
          className="min-w-64 flex-1" value={searchInput} appliedValue={state.filters.keyword ?? ''}
          onValueChange={setSearchInput} onSearch={keyword => state.changeFilters({ keyword })} />
        <div className="w-64">
          <TechnicianServiceSelect services={state.services} value={state.filters.serviceId} onChange={serviceId => state.changeFilters({ serviceId })} loading={state.catalogLoading} />
        </div>
        <div className="w-40">
          <label htmlFor="cls-date-from" className="sr-only">Từ ngày</label>
          <DateInput id="cls-date-from" value={fromText} required={false} pickerBelowField className={dateClass} invalid={invalidDates}
            onChange={text => changeDate('fromDate', text)} />
        </div>
        <span aria-hidden="true" className="text-sm text-ink-muted">đến</span>
        <div className="w-40">
          <label htmlFor="cls-date-to" className="sr-only">Đến ngày</label>
          <DateInput id="cls-date-to" value={toText} required={false} pickerBelowField className={dateClass} invalid={invalidDates}
            onChange={text => changeDate('toDate', text)} />
        </div>
      </div>
      {invalidDates && <p role="alert" className="px-5 pb-3 text-sm text-rose-700 sm:px-6">{state.error}</p>}
      {state.catalogError && <p role="alert" className="px-5 pb-3 text-sm text-rose-700 sm:px-6">{state.catalogError}<button type="button" onClick={state.retryCatalog} className="ml-2 underline">Tải lại danh mục</button></p>}
      {singleRoom && blockedReason && <p className="mx-5 mb-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700 sm:mx-6">
        <Info aria-hidden="true" className="size-4 shrink-0 text-slate-500" /><span>{blockedReason}</span>
      </p>}
      {state.loading && <p role="status" className="p-6 text-center text-sm text-slate-600">Đang tải danh sách bệnh nhân…</p>}
      {loadFailed && <div className="px-5 py-10 text-center text-sm text-slate-700">
        <p className="font-bold">Không thể tải danh sách bệnh nhân.</p>
        <button type="button" className={`${secondary} mt-3`} onClick={state.refresh}>Thử lại</button>
      </div>}
      {!state.loading && state.data && <TechnicianOrderList groups={state.data.content} filtered={filtered} pending={Boolean(pending)}
        nextIds={nextIds} callBlockedReason={blockedReason} onCall={group => run(group, 'call')} onOpen={group => {
          if (group.queueStatus === 'CALLED') setCalling(group);
          else router.push(patientHref(group));
        }} onReturn={group => run(group, 'return')} onReset={resetFilters} />}
      {state.data && <DataTablePagination pageIndex={state.filters.page} pageSize={state.filters.pageSize} totalRecords={state.data.totalElements}
        disabled={state.loading || state.refreshing} ariaLabel="Phân trang bệnh nhân CLS" recordLabel="bệnh nhân"
        onPageChange={page => state.changeFilters({ page })} onPageSizeChange={pageSize => state.changeFilters({ pageSize })} />}
    </AdminListPanel>

    {dialogPatient && <CallingPatientModal key={groupKey(dialogPatient)}
      patient={{ name: dialogPatient.patientFullName, code: dialogPatient.patientCode, birthYear: Number(dialogPatient.orders[0]?.patientDob?.slice(0, 4)) || undefined }}
      room={dialogPatient.roomName ?? 'Phòng CLS'} admitLabel="Tiếp nhận" onClose={closeCall}
      onAdmit={() => perform(dialogPatient, 'receive')} onAbsent={() => perform(dialogPatient, 'absent')} onRecall={() => perform(dialogPatient, 'call')} />}
    <ToastMessage message={actionError} tone="error" durationMs={6000} onDismiss={() => setActionError('')} />
    <ToastMessage message={state.roomError} tone="warning" durationMs={6000} />
    <ToastMessage message={!invalidDates && state.error !== state.roomError ? state.error : ''} tone="error" durationMs={6000} />
    <ToastMessage message={notice} tone="info" onDismiss={() => setNotice('')} />
  </>;
}
