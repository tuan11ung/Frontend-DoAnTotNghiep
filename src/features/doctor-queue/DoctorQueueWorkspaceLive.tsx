'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { AlertCircle, Info, LoaderCircle, Megaphone, Monitor, RefreshCw, Stethoscope, Users } from 'lucide-react';
import { AdminListPanel } from '@/src/shared/components/admin-table/AdminListPanel';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { CallingPatientModal } from '@/src/features/clinical-queue/components/CallingPatientModal';
import { QueuePatientList } from '@/src/features/clinical-queue/components/QueuePatientList';
import { QueueShiftSummary } from '@/src/features/clinical-queue/components/QueueShiftSummary';
import { QueueToolbar } from '@/src/features/clinical-queue/components/QueueToolbar';
import type { QueueFilterStatus, QueueWorkspaceCopy } from '@/src/features/clinical-queue/types';
import { getShiftWindow, useDoctorQueueApi } from './use-doctor-queue-api';
import { SessionIntake } from './SessionIntake';

const COPY: QueueWorkspaceCopy = {
  emptyAssignment: 'Hôm nay bạn chưa được phân công phòng khám.',
  assignmentAriaLabel: 'Ca khám được phân công',
  assignmentLabel: 'Phòng được phân công',
  completedSummary: 'Đã khám',
  readyStatus: 'Phòng sẵn sàng',
  busyStatus: 'Phòng đang hoạt động',
  currentAriaLabel: 'Bệnh nhân đang khám',
  currentStatus: 'Đang khám',
  completeAction: 'Hoàn tất tại hồ sơ khám',
  detailColumn: 'Lý do khám',
  queueTitle: 'Danh sách bệnh nhân',
  filters: ['waiting', 'return-ready', 'absent', 'completed'],
  statusLabels: {
    waiting: 'Đang chờ', 'return-ready': 'Quay lại sau CLS', absent: 'Vắng mặt', 'awaiting-results': 'Chờ kết quả CLS', completed: 'Đã khám', 'in-room': 'Đang khám',
  },
};

const EMPTY_STATES: Record<QueueFilterStatus, { title: string; description: string }> = {
  waiting: { title: 'Hiện chưa có bệnh nhân trong hàng chờ', description: 'Lịch hẹn và lượt đang chờ của ca sẽ xuất hiện tại đây.' },
  'return-ready': { title: 'Chưa có bệnh nhân quay lại sau CLS', description: 'Lượt khám sẽ xuất hiện khi đã có đủ kết quả cận lâm sàng.' },
  absent: { title: 'Không có bệnh nhân vắng mặt', description: 'Các lượt được đánh dấu vắng mặt trong ca sẽ xuất hiện tại đây.' },
  'awaiting-results': { title: 'Không có bệnh nhân đang chờ kết quả CLS', description: 'Các lượt chưa đủ kết quả cận lâm sàng sẽ xuất hiện tại đây.' },
  completed: { title: 'Chưa có bệnh nhân hoàn thành khám', description: 'Các lượt đã hoàn tất trong ca sẽ xuất hiện tại đây.' },
};

const button = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-55';
const secondary = `${button} border border-slate-200 bg-white text-slate-700 enabled:hover:bg-slate-50`;

function callDisabledReason(state: ReturnType<typeof useDoctorQueueApi>) {
  if (state.calling) return '';
  if (state.callingPatient) return 'Hãy xử lý lượt gọi hiện tại.';
  if (state.currentPatient) return 'Hãy hoàn tất hoặc chuyển bệnh nhân đang khám sang CLS trước khi gọi lượt tiếp theo.';
  if (state.nextPatient) return '';
  if (!state.queueReady) return state.queueError ? 'Không tải được hàng chờ. Hãy thử tải lại.' : 'Đang tải hàng chờ…';

  const waiting = state.patients.filter(patient => patient.status === 'waiting');
  if (!waiting.length) return 'Hiện chưa có bệnh nhân trong hàng chờ';

  const room = state.selectedRoom;
  if (room) {
    const { start, end } = getShiftWindow(room);
    if (room.status !== 'ACTIVE') return 'Ca khám chưa hoạt động.';
    if (state.observedAt < start) return `Ca khám bắt đầu lúc ${room.startTime.slice(0, 5)}.`;
    if (state.observedAt >= end) return 'Ca khám đã hết giờ gọi bệnh nhân.';
  }
  if (waiting.some(patient => patient.checkedIn && patient.paymentStatus === 'PAID')) {
    return 'Hệ thống chưa xác định lượt tiếp theo. Hãy kiểm tra phòng hoặc làm mới hàng chờ.';
  }
  const unpaid = waiting.filter(patient => patient.checkedIn && patient.paymentStatus === 'UNPAID').length;
  if (unpaid) return `${unpaid} bệnh nhân chưa hoàn tất thanh toán.`;
  const feePending = waiting.filter(patient => patient.checkedIn && ['FEE_PENDING', 'NOT_BILLED', 'CANCELLED'].includes(patient.paymentStatus ?? '')).length;
  if (feePending) return `${feePending} bệnh nhân cần xác nhận viện phí với lễ tân.`;
  const notCheckedIn = waiting.filter(patient => patient.checkedIn === false).length;
  if (notCheckedIn) return `${notCheckedIn} bệnh nhân chưa hoàn tất thủ tục check-in.`;
  return 'Chưa xác định được lượt đủ điều kiện. Hãy làm mới hàng chờ.';
}

export function DoctorQueueWorkspaceLive({ hospitalId }: { hospitalId?: number }) {
  const state = useDoctorQueueApi();
  const nextCallRef = useRef<HTMLButtonElement>(null);
  const queueSectionRef = useRef<HTMLElement>(null);
  const refocusShift = useRef(false);
  const { shift, currentPatient, callingPatient } = state;
  useEffect(() => {
    if (!refocusShift.current) return;
    refocusShift.current = false;
    document.querySelector<HTMLButtonElement>('#ca-truc [aria-pressed="true"]')?.focus();
  }, [shift?.id]);

  function restoreFocus() {
    window.requestAnimationFrame(() => {
      if (nextCallRef.current && !nextCallRef.current.disabled) nextCallRef.current.focus();
      else queueSectionRef.current?.focus();
    });
  }

  if (!shift) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-700 shadow-sm" role={state.error ? 'alert' : 'status'}>
        <p>{state.loading ? 'Đang tải ca khám được phân công…' : state.error || COPY.emptyAssignment}</p>
        {state.error && <button className={`${secondary} mt-3`} onClick={state.retry} type="button"><RefreshCw className="size-4" aria-hidden="true" /> Thử lại</button>}
      </section>
    );
  }

  const callBlocked = callDisabledReason(state);
  const redundantEmptyNotice = Boolean(
    callBlocked
    && state.queueReady
    && state.statusFilter === 'waiting'
    && state.visiblePatients.length === 0
    && !state.filtered
    && callBlocked === EMPTY_STATES.waiting.title,
  );
  const selectedReturnVisible = state.visiblePatients.some(patient => patient.id === state.selectedReturnId);

  const publicBoard = hospitalId ? (
    <Link href={{ pathname: '/queue', query: { facility: hospitalId, schedule: shift.id } }} target="_blank" rel="noopener noreferrer" className={secondary}>
      <Monitor aria-hidden="true" className="size-4 text-blue-700" />
      Mở bảng gọi số<span className="sr-only"> (mở tab mới)</span>
    </Link>
  ) : undefined;

  return (
    <>
      <SessionIntake
        key={shift.id}
        scheduleId={Number(shift.id)}
        renderRoom={intake => (
          <QueueShiftSummary action={publicBoard} busy={Boolean(currentPatient)}
            statusUnknown={!state.queueReady}
            roomPaused={state.selectedRoom?.status !== 'ACTIVE'}
            selectionLocked={Boolean(currentPatient || callingPatient || state.calling || state.continuing)}
            completed={state.counts.completed} copy={COPY} intake={intake}
            onChange={id => { refocusShift.current = true; state.changeShift(id); }}
            shift={shift} shifts={state.shifts} total={state.patients.length} />
        )}
      />

      {state.currentEncounters.length > 0 && (
        <section aria-label={COPY.currentAriaLabel} className="space-y-2.5 rounded-2xl border border-blue-200 bg-blue-50/80 px-5 py-4 shadow-sm">
          <h2 className="text-sm font-bold text-blue-900">Bệnh nhân đang khám</h2>
          {state.currentEncounters.map(({ patient, href }) => (
            <div key={patient.id} className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid min-h-10 min-w-10 shrink-0 place-items-center rounded-lg border border-blue-200/80 bg-white px-2 text-base font-extrabold text-blue-800 tabular-nums">{String(patient.number).padStart(3, '0')}</span>
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <p className="text-sm font-bold text-slate-900">{patient.name}</p>
                  <p className="text-sm text-slate-600">{patient.birthYear ?? 'Chưa cập nhật năm sinh'} · {patient.detail}</p>
                </div>
              </div>
              {href && <Link href={href} aria-label={`Mở hồ sơ khám bệnh của ${patient.name}`} className={`${secondary} border-blue-200 text-blue-700 enabled:hover:bg-blue-50`}>Mở hồ sơ khám bệnh</Link>}
            </div>
          ))}
        </section>
      )}

      <AdminListPanel
        ref={queueSectionRef}
        tabIndex={-1}
        aria-labelledby="queue-title"
        aria-busy={state.loading || state.refreshing}
        headingLevel="h2"
        headingId="queue-title"
        title={state.returnQueueActive ? 'Bệnh nhân quay lại sau CLS' : COPY.queueTitle}
        icon={<Users className="size-5" />}
        compactHeaderBottom
        headerDivider={false}
        className="flex-none overflow-visible focus-visible:outline-2 focus-visible:outline-blue-700"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              aria-label="Làm mới hàng chờ"
              className={`${secondary} px-3.5`}
              disabled={state.refreshing || state.loading}
              onClick={state.refresh}
              type="button"
            >
              <RefreshCw aria-hidden="true" className={`size-4 ${state.refreshing ? 'motion-safe:animate-spin' : ''}`} />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
            {state.returnQueueActive && (
              <button aria-busy={state.continuing} className={`${button} border border-emerald-200 bg-emerald-50 text-emerald-900 enabled:hover:bg-emerald-100`}
                disabled={!state.selectedReturnPatient || !selectedReturnVisible || Boolean(currentPatient) || state.continuing} onClick={() => void state.continueDiagnosis()} type="button">
                <Stethoscope aria-hidden="true" className="size-4" /> {state.continuing ? 'Đang mở lượt khám…' : 'Tiếp tục chẩn đoán'}
              </button>
            )}
            <button aria-busy={state.calling} aria-describedby={callBlocked ? 'doctor-call-reason' : undefined}
              className={`${button} bg-blue-700 px-4 font-bold text-white shadow-sm enabled:hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-500 disabled:opacity-100 disabled:shadow-none`}
              disabled={!state.nextPatient || Boolean(currentPatient) || Boolean(callingPatient) || state.calling} onClick={() => void state.callNextPatient()} ref={nextCallRef} type="button">
              {state.calling ? <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" /> : <Megaphone aria-hidden="true" className="size-4" />}
              {state.calling ? 'Đang gọi…' : 'Gọi bệnh nhân tiếp theo'}
            </button>
          </div>
        }
      >
        <QueueToolbar counts={state.queueReady ? state.counts : undefined} filters={COPY.filters} onQuery={state.setQuery}
          searchInput={state.searchInput} onSearchInput={state.setSearchInput} onStatus={state.setStatusFilter}
          onTag={state.setTagFilter} query={state.query} resultCount={state.queueReady ? state.visiblePatients.length : undefined}
          status={state.statusFilter} statusLabels={COPY.statusLabels} tag={state.tagFilter} tagKeys={['online', 'return']} />
        {state.error && <p role="alert" className="mx-5 mt-3 flex gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 sm:mx-6">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> {state.error}
        </p>}
        {state.queueError && state.queueReady && <p role="alert" className="mx-5 mt-3 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 sm:mx-6">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> Dữ liệu hàng chờ gần nhất có thể đã cũ. {state.queueError}
        </p>}
        {callBlocked && (redundantEmptyNotice ? (
          <span id="doctor-call-reason" className="sr-only">{callBlocked}</span>
        ) : (
          <p id="doctor-call-reason" className="mx-5 my-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700 sm:mx-6">
            <Info aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
            <span>{callBlocked}</span>
          </p>
        ))}

        {!state.queueReady ? (
          <div className="px-5 py-10 text-center text-sm text-slate-700 sm:px-6" role={state.queueError ? 'alert' : 'status'}>
            {state.queueError ? <>
              <p className="font-bold">Không thể tải danh sách bệnh nhân.</p>
              <p className="mt-1">{state.queueError}</p>
              <button type="button" className={`${secondary} mt-3`} disabled={state.refreshing} onClick={state.refresh}>Thử lại</button>
            </> : 'Đang tải danh sách bệnh nhân…'}
          </div>
        ) : (
          <QueuePatientList layout="table" detailLabel={COPY.detailColumn} statusLabels={COPY.statusLabels}
            onPresent={state.statusFilter === 'absent' ? state.markPresent : undefined} pendingPresent={state.pendingPresent}
            emptyTitle={EMPTY_STATES[state.statusFilter].title} emptyDescription={EMPTY_STATES[state.statusFilter].description}
            filtered={state.filtered} filterKind={state.query.trim() ? 'search' : state.tagFilter ? 'tag' : undefined}
            nextId={state.returnQueueActive ? undefined : state.nextPatient?.id} onResetFilters={state.resetFilters}
            onSelect={state.returnQueueActive ? patient => state.setSelectedReturnId(patient.id) : undefined}
            patients={state.visiblePatients} selectedId={state.returnQueueActive ? state.selectedReturnId : undefined} />
        )}
      </AdminListPanel>

      {callingPatient && <CallingPatientModal initialCallCount={state.initialCallCount} key={callingPatient.id}
        onAbsent={async () => { await state.markAbsent(); restoreFocus(); }}
        onAdmit={async () => { await state.admitPatient(); restoreFocus(); }}
        onClose={() => { state.closeCall(); restoreFocus(); }}
        onRecall={state.recallPatient} patient={callingPatient} room={shift.room} />}
      <ToastMessage message={state.notice} tone="info" onDismiss={state.dismissNotice} />
    </>
  );
}
