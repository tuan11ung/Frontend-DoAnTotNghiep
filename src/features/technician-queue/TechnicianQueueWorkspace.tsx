'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, DoorOpen, LoaderCircle, Megaphone, RefreshCw, ShieldCheck } from 'lucide-react';
import { CallingPatientModal } from '@/src/features/clinical-queue/components/CallingPatientModal';
import { QueueToolbar } from '@/src/features/clinical-queue/components/QueueToolbar';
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
const inputClass = 'mt-1 block h-10 min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus-visible:border-primary-pressed focus-visible:ring-2 focus-visible:ring-tint-border';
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

function RoomCallControl({ room, head, ready, pending, onOpen, onCall }: {
  room: TechnicianRoom; head?: TechnicianOrderGroup; ready: boolean; pending: TechnicianQueueAction | null;
  onOpen: (group: TechnicianOrderGroup) => void; onCall: (group: TechnicianOrderGroup) => void;
}) {
  if (head?.queueStatus === 'CALLED') return <button className={primary} type="button" disabled={Boolean(pending)}
    onClick={() => onOpen(head)}><Megaphone aria-hidden="true" className="size-4" /> Mở lượt đang gọi</button>;

  const blocked = !room.active ? 'Phòng tạm ngưng.'
    : head?.queueStatus === 'IN_PROGRESS' ? 'Hoàn tất thực hiện cho bệnh nhân hiện tại trước khi gọi lượt tiếp theo.'
    : !ready ? 'Chưa tải được lượt tiếp theo.'
    : head?.canCall ? '' : 'Hiện chưa có bệnh nhân đủ điều kiện gọi.';
  return <div className="space-y-1 sm:text-right">
    <button className={primary} type="button" disabled={Boolean(blocked || pending)} aria-describedby={blocked ? `cls-call-reason-${room.id}` : undefined}
      onClick={() => { if (head) onCall(head); }}>
      {pending === 'call' ? <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" /> : <Megaphone aria-hidden="true" className="size-4" />}
      {pending === 'call' ? 'Đang gọi…' : 'Gọi bệnh nhân tiếp theo'}
    </button>
    {blocked && <p id={`cls-call-reason-${room.id}`} className="text-xs text-slate-600">{blocked}</p>}
  </div>;
}

export function TechnicianQueueWorkspace() {
  const access = useTechnicianAccess();
  if (access.loading) return <p className="rounded-xl bg-white p-6 text-center text-sm" role="status">Đang kiểm tra phiên đăng nhập…</p>;
  if (!access.allowed) return <section className="rounded-xl bg-white p-8 text-center">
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

  const callNext = (group: TechnicianOrderGroup) => run(group, 'call');
  const singleRoom = state.rooms.length === 1 ? state.rooms[0] : undefined;
  return <>
    {state.rooms.map(room => {
      const head = roomHeads.get(room.id);
      const occupied = head?.queueStatus === 'CALLED' || head?.queueStatus === 'IN_PROGRESS';
      return <section key={room.id} aria-label={room.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint text-primary"><DoorOpen aria-hidden="true" className="size-5" /></span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-600">Phòng được phân công</p>
            <h2 className="text-xl font-bold text-slate-900 wrap-anywhere">{room.name}</h2>
            {room.location && <p className="text-sm text-slate-600">{room.location}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone={!room.active ? 'neutral' : !roomStateReady ? 'warning' : occupied ? 'activeCare' : 'success'}>
            {!room.active ? 'Phòng tạm ngưng' : !roomStateReady ? 'Đang cập nhật phòng' : occupied ? 'Phòng đang hoạt động' : 'Phòng sẵn sàng'}
          </StatusBadge>
          {!singleRoom && <RoomCallControl room={room} head={head} ready={roomStateReady} pending={pending} onOpen={setCalling} onCall={callNext} />}
        </div>
      </section>;
    })}
    {!state.roomLoading && !state.roomError && !state.rooms.length && <p role="status" className="rounded-xl bg-white p-6 text-center text-sm">Bạn chưa được phân công phòng CLS.</p>}

    {activePatients.length > 0 && <section aria-label="Bệnh nhân đang thực hiện" className="space-y-2 rounded-xl bg-tint/80 px-4 py-3 sm:px-5">
      <h2 className="text-sm font-bold text-navy">Bệnh nhân đang thực hiện</h2>
      {activePatients.map(group => <div key={groupKey(group)} className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-sm font-bold text-slate-900">{group.patientFullName}</p><p className="text-sm text-slate-600">{group.patientCode}{!singleRoom && group.roomName && ` · ${group.roomName}`}</p></div>
        <Link href={patientHref(group)} className={`${secondary} text-primary`}>Mở trang thực hiện</Link>
      </div>)}
    </section>}

    <section aria-labelledby="cls-queue-title" aria-busy={state.loading || state.refreshing} className="min-w-0 rounded-xl bg-white focus-visible:outline-2 focus-visible:outline-primary-pressed" ref={queueRef} tabIndex={-1}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-2 sm:px-6">
        <div className="flex items-center gap-2">
          <h2 id="cls-queue-title" className="text-lg font-semibold text-slate-900">Danh sách bệnh nhân</h2>
          <button type="button" aria-label="Làm mới hàng chờ" disabled={state.refreshing || Boolean(pending)} onClick={state.refresh}
            className="grid size-9 place-items-center rounded-lg text-slate-600 enabled:hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:opacity-55">
            <RefreshCw aria-hidden="true" className={`size-4 ${state.refreshing ? 'motion-safe:animate-spin' : ''}`} />
          </button>
        </div>
        {singleRoom && <RoomCallControl room={singleRoom} head={roomHeads.get(singleRoom.id)} ready={roomStateReady} pending={pending} onOpen={setCalling} onCall={callNext} />}
      </div>
      {[actionError, state.error, state.roomError].filter((message, index, messages) => message && messages.indexOf(message) === index).map(message =>
        <p key={message} role="alert" className="mx-4 mt-2 flex gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800 sm:mx-6"><AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{message}</p>
      )}
      <QueueToolbar filters={tabs} statusLabels={tabLabels} status={state.filters.status} onStatus={status => state.changeFilters({ status })}
        query={state.filters.keyword ?? ''} searchInput={searchInput} onSearchInput={setSearchInput}
        onQuery={keyword => state.changeFilters({ keyword })} searchLabel="Tìm bệnh nhân theo tên hoặc mã"
        searchPlaceholder="Tìm tên hoặc mã bệnh nhân…" searchMaxLength={120}
        resultCount={state.data?.totalElements} />
      <div className="flex flex-wrap items-end gap-3 px-4 pb-3 sm:px-6">
        <TechnicianServiceSelect services={state.services} value={state.filters.serviceId} onChange={serviceId => state.changeFilters({ serviceId })} loading={state.catalogLoading} />
        <label className="text-xs font-bold">Từ ngày<input className={inputClass} type="date" value={state.filters.fromDate} onChange={event => state.changeFilters({ fromDate: event.target.value })} /></label>
        <label className="text-xs font-bold">Đến ngày<input className={inputClass} type="date" value={state.filters.toDate} onChange={event => state.changeFilters({ toDate: event.target.value })} /></label>
      </div>
      {state.catalogError && <p role="alert" className="px-4 pb-3 text-sm text-rose-700 sm:px-6">{state.catalogError}<button type="button" onClick={state.retryCatalog} className="ml-2 underline">Tải lại danh mục</button></p>}
      {state.loading ? <p role="status" className="p-6 text-center text-sm text-slate-600">Đang tải danh sách bệnh nhân…</p>
        : state.data && <TechnicianOrderList groups={state.data.content} filtered={filtered} pending={Boolean(pending)}
          nextIds={state.roomHeads.filter(group => group.canCall).map(groupKey)} onOpen={group => {
            if (group.queueStatus === 'CALLED') setCalling(group);
            else router.push(patientHref(group));
          }} onReturn={group => run(group, 'return')} onReset={resetFilters} />}
      {state.data && <DataTablePagination pageIndex={state.filters.page} pageSize={state.filters.pageSize} totalRecords={state.data.totalElements}
        disabled={state.loading || state.refreshing} ariaLabel="Phân trang bệnh nhân CLS" recordLabel="bệnh nhân"
        onPageChange={page => state.changeFilters({ page })} onPageSizeChange={pageSize => state.changeFilters({ pageSize })} />}
    </section>

    {dialogPatient && <CallingPatientModal key={groupKey(dialogPatient)}
      patient={{ name: dialogPatient.patientFullName, code: dialogPatient.patientCode, birthYear: Number(dialogPatient.orders[0]?.patientDob?.slice(0, 4)) || undefined }}
      room={dialogPatient.roomName ?? 'Phòng CLS'} admitLabel="Tiếp nhận" onClose={closeCall}
      onAdmit={() => perform(dialogPatient, 'receive')} onAbsent={() => perform(dialogPatient, 'absent')} onRecall={() => perform(dialogPatient, 'call')} />}
    <ToastMessage message={notice} tone="info" onDismiss={() => setNotice('')} />
  </>;
}
