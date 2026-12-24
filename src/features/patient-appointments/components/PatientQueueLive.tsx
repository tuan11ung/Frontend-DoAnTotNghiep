'use client';

import { formatQueueNumber } from '@/src/shared/utils/queue-number';


import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Stethoscope, Users, X } from 'lucide-react';
import type { PatientAppointment } from '@/src/shared/types/appointment';
import { watchExamQueue } from '@/src/shared/lib/exam-queue-events';
import { bookingRequest } from '@/src/features/booking/api/booking-api';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';

type Ticket = { number: number; status: 'WAITING' | 'CALLED' | 'IN_PROGRESS' | 'WAITING_PAYMENT'; own: boolean };
type Continuation = { number: number; status: 'WAITING_CLS' | 'RETURN_READY'; own: boolean };
const ongoing = (status: string) => ['IN_PROGRESS', 'WAITING_CLS', 'RETURN_READY', 'RETURN_CALLED'].includes(status);
type Queue = {
  number: number; status: string; position: number | null; aheadCount: number | null;
  missed: boolean; remainingNormalTurns: number; tickets: Ticket[]; continuations?: Continuation[]; updatedAt: string;
  date: string; startTime: string; endTime: string; roomName: string; roomLocation: string | null;
  sessionState: 'UPCOMING' | 'ACTIVE' | 'ENDED' | 'CANCELLED';
};

function usePatientQueue(appointmentId: string) {
  const [snapshot, setSnapshot] = useState<{ id: string; data: Queue | null; error: string }>({ id: appointmentId, data: null, error: '' });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let disposed = false;
    let controller: AbortController | undefined;
    let running = false;
    let finished = false;
    async function load() {
      if (disposed || running || finished || document.visibilityState === 'hidden') return;
      running = true;
      controller = new AbortController();
      try {
        const data = await bookingRequest<Queue>('appointments/queue', { appointmentId: Number(appointmentId) }, controller.signal);
        if (!Array.isArray(data.tickets) || typeof data.updatedAt !== 'string') throw new Error('Dữ liệu hàng chờ không hợp lệ.');
        if (!disposed) {
          setSnapshot({ id: appointmentId, data, error: '' });
          finished = (['ENDED', 'CANCELLED'].includes(data.sessionState) && !ongoing(data.status)) || ['COMPLETED', 'CANCELLED'].includes(data.status);
        }
      } catch (error) {
        if (!disposed && !controller.signal.aborted) setSnapshot(previous => ({
          id: appointmentId, data: previous.id === appointmentId ? previous.data : null,
          error: error instanceof Error ? error.message : 'Không tải được hàng chờ.',
        }));
        throw error;
      } finally {
        running = false;
      }
    }
    const stop = watchExamQueue({ kind: 'patient' }, () => load(), error => {
      if (!disposed && !finished) setSnapshot(previous => ({ id: appointmentId, data: previous.id === appointmentId ? previous.data : null, error }));
    });
    return () => { disposed = true; controller?.abort(); stop(); };
  }, [appointmentId, revision]);
  return { data: snapshot.id === appointmentId ? snapshot.data : null, error: snapshot.id === appointmentId ? snapshot.error : '', retry: () => setRevision(value => value + 1) };
}


const statusLabel = (status: Ticket['status']) => ({ WAITING: 'Đang chờ', CALLED: 'Đang được gọi', IN_PROGRESS: 'Đang khám', WAITING_PAYMENT: 'Chờ thanh toán tiền khám' })[status];

function AheadCount({ data }: { data: Queue }) {
  if (data.aheadCount == null) return null;
  if (data.status === 'COMPLETED' || data.status === 'WAITING_PAYMENT') return null;
  if (data.sessionState === 'ENDED' || data.sessionState === 'CANCELLED') return null;

  const own = data.tickets.find(ticket => ticket.own);
  let ending = '.';
  // "own &&" nghĩa là: chỉ đọc trạng thái khi tìm thấy phiếu của mình (giống own != null trong Java).
  if (data.aheadCount === 0 && own && own.status === 'WAITING') {
    ending = ' — sắp đến lượt, hãy ở gần phòng khám.';
  }
  return <p aria-live="polite" className="flex items-center gap-2 text-sm text-ink"><Users aria-hidden="true" className="size-4 shrink-0 text-primary" /><span>Còn <strong>{data.aheadCount}</strong> người trước bạn{ending}</span></p>;
}

function QueueError({ error, retry, stale }: { error: string; retry: () => void; stale: boolean }) {
  return <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{stale && 'Dữ liệu dưới đây có thể đã cũ. '}{error}<button type="button" onClick={retry} className="ml-2 font-bold underline">Thử lại</button></div>;
}

// Nhãn trạng thái ở thẻ tóm tắt. Điều kiện đứng trước được ưu tiên.
function queueStateLabel(data: Queue): string {
  if (data.status === 'COMPLETED') return 'Đã hoàn tất khám';
  if (data.status === 'CANCELLED') return 'Lịch đã hủy';
  if (data.sessionState === 'CANCELLED') return 'Ca khám đã bị hủy';
  if (data.sessionState === 'ENDED' && !ongoing(data.status)) return 'Ca khám đã kết thúc';

  const own = data.tickets.find(ticket => ticket.own);
  // "own &&" nghĩa là: chỉ đọc trạng thái khi tìm thấy phiếu của mình (giống own != null trong Java).
  if (own && own.status === 'IN_PROGRESS') return 'Đang khám';
  if (own && own.status === 'CALLED') return 'Đã đến lượt bạn';

  if (data.status === 'IN_PROGRESS') return 'Đang khám';
  if (data.status === 'RETURN_CALLED') return 'Đã đến lượt bạn';
  if (data.status === 'WAITING_CLS') return 'Đang chờ kết quả CLS';
  if (data.status === 'RETURN_READY') return 'Chờ bác sĩ khám tiếp';
  if (data.status === 'ABSENT') return 'Đã lỡ lượt gọi';
  if (data.status === 'NO_SHOW') return 'Vắng mặt';
  if (data.status === 'WAITING_PAYMENT') return 'Chờ thanh toán tiền khám';
  if (data.status === 'BOOKED') return 'Chưa check-in';
  if (data.sessionState === 'UPCOMING') return 'Ca khám chưa bắt đầu';
  return 'Đang chờ đến lượt';
}

function QueueSummary({ data }: { data: Queue }) {
  return <section aria-label="Tiến độ hàng chờ" className="flex items-center justify-between gap-4 rounded-lg border border-tint-border bg-tint p-4">
    <div className="min-w-0 space-y-2">
      <p role="status" className="inline-block rounded-lg border border-tint-border bg-white px-2.5 py-0.5 text-xs font-semibold text-primary">{queueStateLabel(data)}</p>
      <AheadCount data={data} />
    </div>
    <div className="min-w-26 shrink-0 rounded-lg border border-tint-border bg-white px-4 py-2.5 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">Số phiếu</p>
      <p className="mt-0.5 text-3xl font-extrabold tabular-nums text-primary">{formatQueueNumber(data.number)}</p>
    </div>
  </section>;
}

// Khung chung cho một danh sách: tiêu đề đứng yên, phần bên dưới tự cuộn.
function QueueCard({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return <section aria-label={title} className="overflow-hidden rounded-lg border border-slate-300">
    <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <span className="shrink-0 text-xs font-semibold tabular-nums text-ink-muted">{count} lượt</span>
    </div>
    {children}
  </section>;
}

function QueueRow({ number, own, state }: { number: number; own: boolean; state: string }) {
  let rowStyle = 'text-ink-muted';
  let name = 'Bệnh nhân';
  let nameStyle = 'whitespace-nowrap';
  let stateStyle = '';
  if (own) {
    rowStyle = 'bg-tint font-semibold text-ink';
    name = 'Bạn / hồ sơ đang xem';
    nameStyle = '';
    stateStyle = 'inline-block rounded-lg border border-tint-border bg-white px-2.5 py-0.5 text-primary';
  }
  return <tr data-own={own} className={rowStyle}>
    <td className="w-16 py-2.5 pl-4 font-bold tabular-nums text-navy">{formatQueueNumber(number)}</td>
    <td className={`px-2 py-2.5 ${nameStyle}`}>{name}</td>
    <td className="py-2.5 pr-4 text-right text-xs font-semibold"><span className={stateStyle}>{state}</span></td>
  </tr>;
}

function QueueTable({ tickets }: { tickets: Ticket[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const scrolledToOwn = useRef(false);
  // Cuộn tới dòng của bạn đúng một lần. useEffect chạy sau khi ScrollableTable đã giới hạn chiều cao.
  useEffect(() => {
    const container = viewport.current;
    if (!container || scrolledToOwn.current || container.clientHeight === 0) return;
    const ownRow = container.querySelector('[data-own="true"]');
    if (!ownRow) return;
    const rowTop = ownRow.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
    // Chỉ đổi vị trí cuộn của bảng (scrollIntoView sẽ cuộn cả modal).
    container.scrollTop = rowTop - (container.clientHeight - ownRow.clientHeight) / 2;
    scrolledToOwn.current = true;
  }, [tickets]);

  return <QueueCard title="Thứ tự phục vụ dự kiến" count={tickets.length}>
    {tickets.length === 0 ? <p className="p-4 text-sm text-ink-muted">Chưa có người đã check-in trong hàng chờ.</p> : <ScrollableTable ref={viewport} label="Danh sách tại phòng" visibleRows={5.5}>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Số phiếu, người bệnh và trạng thái theo thứ tự phục vụ</caption>
        <tbody className="divide-y divide-slate-200">{tickets.map(ticket => <QueueRow key={ticket.number} number={ticket.number} own={ticket.own} state={statusLabel(ticket.status)} />)}</tbody>
      </table>
    </ScrollableTable>}
  </QueueCard>;
}

function ContinuationTable({ tickets }: { tickets: Continuation[] }) {
  return <QueueCard title="Đang thực hiện / chờ quay lại sau CLS" count={tickets.length}>
    <ScrollableTable label="Danh sách chờ quay lại sau CLS" visibleRows={5.5}>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Số phiếu, người bệnh và trạng thái cận lâm sàng</caption>
        <tbody className="divide-y divide-slate-200">{tickets.map(ticket => {
          const state = ticket.status === 'WAITING_CLS' ? 'Đang thực hiện / chờ kết quả' : 'Chờ bác sĩ tiếp tục khám';
          return <QueueRow key={ticket.number} number={ticket.number} own={ticket.own} state={state} />;
        })}</tbody>
      </table>
    </ScrollableTable>
  </QueueCard>;
}

export function PatientQueueDialogLive({ appointment, onClose }: { appointment: PatientAppointment; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { data, error, retry } = usePatientQueue(appointment.id);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialog.current?.showModal();
    return () => opener?.focus();
  }, []);

  let roomName = appointment.roomName;
  let roomLocation: string | null = null;
  if (data) {
    roomLocation = data.roomLocation;
    if (data.roomName) roomName = data.roomName;
  }
  // filter(Boolean) bỏ các phần rỗng để không thừa dấu chấm giữa.
  const roomDetail = [roomLocation, appointment.doctorName].filter(Boolean).join(' · ');
  const continuations = data && data.continuations ? data.continuations : [];

  return <dialog ref={dialog} aria-labelledby="patient-live-queue-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }} className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-[540px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50">
    <header className="sticky top-0 z-20 flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
      <div>
        <h2 id="patient-live-queue-title" className="text-xl font-bold text-ink">Phòng khám & hàng chờ</h2>
        <div aria-hidden="true" className="mt-1.5 h-1 w-16 rounded-full bg-danger" />
      </div>
      <button type="button" onClick={onClose} aria-label="Đóng hàng chờ" className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-ink-muted hover:border-tint-border hover:bg-tint hover:text-navy"><X aria-hidden="true" className="size-5" /></button>
    </header>
    <div className="space-y-4 p-5">
      <div className="flex items-start gap-3">
        <div aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-tint-border bg-tint text-primary"><Stethoscope className="size-5" /></div>
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-ink">{roomName}</h3>
          <p className="text-sm text-ink-muted">{roomDetail}</p>
        </div>
      </div>
      {error && <QueueError error={error} retry={retry} stale={!!data} />}
      {!data && !error && <p role="status" className="py-6 text-center text-sm text-ink-muted">Đang tải hàng chờ…</p>}
      {data && <>
        <QueueSummary data={data} />
        <QueueTable tickets={data.tickets} />
        {continuations.length > 0 && <ContinuationTable tickets={continuations} />}
      </>}
    </div>
  </dialog>;
}
