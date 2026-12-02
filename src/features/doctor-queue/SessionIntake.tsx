'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { watchExamQueue } from '@/src/shared/lib/exam-queue-events';
import { clinicalRequest } from '@/src/shared/lib/clinical-api';
import { Modal } from '@/src/shared/components/Modal';
import { PrimaryActionButton } from '@/src/shared/components/PrimaryActionButton';

interface IntakeState {
  acceptingNewPatients: boolean;
  sessionEnded: boolean;
}

export function SessionIntake({ scheduleId, renderRoom }: {
  scheduleId: number;
  renderRoom: (intake: ReactNode) => ReactNode;
}) {
  const [data, setData] = useState<IntakeState | null>(null);
  const [error, setError] = useState('');
  const [intakeMessage, setIntakeMessage] = useState<{ text: string; failed?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [confirmPause, setConfirmPause] = useState(false);
  const mutating = useRef(false);
  const generation = useRef(0);

  useEffect(() => watchExamQueue({ kind: 'clinic', workScheduleId: scheduleId }, async signal => {
    if (mutating.current) return;
    const version = generation.current;
    const next = await clinicalRequest<IntakeState>('work-schedules/workload', { id: scheduleId }, signal);
    if (!signal.aborted && version === generation.current) {
      setData(next);
      setError('');
    }
  }, setError), [scheduleId, revision]);

  async function toggle() {
    if (!data || mutating.current || data.sessionEnded) return;
    mutating.current = true;
    generation.current++;
    setConfirmPause(false);
    setBusy(true);
    setIntakeMessage(null);
    try {
      const next = await clinicalRequest<IntakeState>('work-schedules/intake', { scheduleId, acceptingNewPatients: !data.acceptingNewPatients });
      setData(next);
      setError('');
      setIntakeMessage({ text: next.acceptingNewPatients ? 'Đã mở lại tiếp nhận lượt mới.' : 'Đã tạm ngừng tiếp nhận lượt mới.' });
    } catch (failure) {
      setIntakeMessage({ failed: true, text: failure instanceof Error ? failure.message : 'Không thay đổi được tiếp nhận.' });
    } finally {
      mutating.current = false;
      setBusy(false);
      setRevision(value => value + 1);
    }
  }

  const admissionLabel = data
    ? data.sessionEnded ? 'Hết giờ tiếp nhận' : data.acceptingNewPatients ? 'Đang nhận lượt mới' : 'Đã tạm ngưng nhận lượt mới'
    : error ? 'Chưa xác định trạng thái tiếp nhận' : 'Đang tải trạng thái tiếp nhận…';

  const intake = (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <div className="min-w-0">
        <p className="text-xs text-slate-600">Tiếp nhận bệnh nhân</p>
        <p className={`text-sm font-semibold ${data && (!data.acceptingNewPatients || data.sessionEnded) ? 'text-amber-900' : data?.acceptingNewPatients ? 'text-emerald-800' : 'text-slate-700'}`}>{admissionLabel}</p>
      </div>
      {data && !data.sessionEnded && (
        <button type="button" disabled={busy} aria-busy={busy} aria-haspopup={data.acceptingNewPatients ? 'dialog' : undefined}
          className="min-h-10 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-800 transition-colors enabled:hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-55"
          onClick={() => data.acceptingNewPatients ? setConfirmPause(true) : void toggle()}>
          {busy ? 'Đang cập nhật…' : data.acceptingNewPatients ? 'Tạm ngưng nhận lượt mới' : 'Tiếp tục nhận lượt mới'}
        </button>
      )}
      {error && <div className="basis-full text-xs text-amber-900">
        <p role="status">{data ? 'Có thể dữ liệu tiếp nhận đã cũ. ' : ''}{error}</p>
        <button type="button" disabled={busy} className="mt-1 font-semibold text-blue-700 underline"
          onClick={() => { setError(''); setRevision(value => value + 1); }}>Tải lại trạng thái</button>
      </div>}
      {intakeMessage && <p className={`basis-full text-sm ${intakeMessage.failed ? 'text-rose-700' : 'text-emerald-700'}`} role={intakeMessage.failed ? 'alert' : 'status'}>{intakeMessage.text}</p>}
    </div>
  );

  return (
    <>
      {renderRoom(intake)}
      <Modal open={confirmPause} size="md" aria-label="Tạm ngưng nhận lượt mới" aria-describedby="doctor-intake-pause-description" onClose={() => setConfirmPause(false)}>
        <div className="space-y-4 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Tạm ngưng nhận lượt mới?</h2>
          <p id="doctor-intake-pause-description" className="text-sm leading-6 text-slate-600">Phòng sẽ tạm ngưng nhận lượt mới trong ca này. Bệnh nhân đã có lịch và người đang chờ vẫn được khám theo quy trình hiện tại.</p>
          <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button type="button" autoFocus className="min-h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-700" onClick={() => setConfirmPause(false)}>Giữ tiếp nhận</button>
            <PrimaryActionButton disabled={!data?.acceptingNewPatients || data.sessionEnded} onClick={() => void toggle()}>Xác nhận tạm ngưng</PrimaryActionButton>
          </div>
        </div>
      </Modal>
    </>
  );
}
