'use client';

import { RefreshCw } from 'lucide-react';
import { FormSelect } from '@/src/shared/components/FormSelect';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useReceptionData } from '../ReceptionDataProvider';
import type { ReceptionAppointment, ReceptionSlot, ReceptionSpecialtyChangeResult, SpecialtyTransferQuote } from '../api/reception-api';
import { ReceptionDialog } from './ReceptionDialog';
import { receptionButton, receptionError } from './reception-ui';
import { CareCostBreakdown } from '@/src/shared/components/CareCostBreakdown';
import { money } from '@/src/features/patient-payments/payment.types';

export function ReceptionSpecialtyChange({ appointment, onClose, onChanged }: {
  appointment: ReceptionAppointment; onClose: () => void; onChanged: (result: ReceptionSpecialtyChangeResult) => void;
}) {
  const { api } = useReceptionData();
  const [slots, setSlots] = useState<ReceptionSlot[] | null>(null);
  const [specialtyId, setSpecialtyId] = useState('');
  const [slotId, setSlotId] = useState('');
  const [quoted, setQuoted] = useState<{ slotId: string; value: SpecialtyTransferQuote } | null>(null);
  const [reason, setReason] = useState('Bệnh nhân đặt online sai chuyên khoa.');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    api.specialtyChangeSlots(appointment.appointmentId, controller.signal).then(rows => {
      if (!controller.signal.aborted) { setSlots(rows); setError(''); }
    }).catch(e => { if (!controller.signal.aborted) setError(receptionError(e)); });
    return () => controller.abort();
  }, [api, appointment.appointmentId, revision]);
  const specialties = [...new Map(slots?.map(slot => [slot.specialtyId, slot.specialtyName])).entries()];
  const choice = slots?.find(slot => String(slot.timeSlotId) === slotId);
  const quote = quoted?.slotId === slotId ? quoted.value : null;
  useEffect(() => {
    if (!slotId) return;
    const controller = new AbortController();
    api.specialtyChangePreview(appointment.appointmentId, Number(slotId), controller.signal)
      .then(value => { if (!controller.signal.aborted) setQuoted({ slotId, value }); })
      .catch(e => { if (!controller.signal.aborted) setError(receptionError(e)); });
    return () => controller.abort();
  }, [api, appointment.appointmentId, slotId]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (lock.current || !choice || !quote || quote.targetFee == null || !reason.trim()) return;
    lock.current = true; setBusy(true); setError('');
    try { onChanged(await api.changeSpecialty(appointment.appointmentId, choice.timeSlotId, reason.trim(), quote.targetFee, quote.paidAmount)); }
    catch (e) { setError(receptionError(e)); }
    finally { lock.current = false; setBusy(false); }
  }
  function reload() { setSlots(null); setSlotId(''); setSpecialtyId(''); setError(''); setRevision(value => value + 1); }
  const selectClass = 'mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 mc-control-text transition-colors hover:enabled:border-slate-400 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:bg-slate-100';
  return <ReceptionDialog title="Đổi chuyên khoa và tiếp nhận tại quầy" onClose={() => { if (!busy) onClose(); }}>
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="mc-body-emphasis font-bold text-slate-900">{appointment.patientName}</p>
          <span className="mc-caption font-mono text-slate-600">Lịch {appointment.appointmentCode}</span>
        </div>
        <p className="mc-body text-slate-700">Chuyên khoa đang đặt: <strong className="font-semibold text-slate-900">{appointment.specialtyName}</strong> · {appointment.roomName}</p>
      </div>
      <p className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 mc-body text-amber-900">Sau khi đổi, bệnh nhân được check-in tại phòng mới theo đăng ký offline và nhận số thứ tự mới. Hình thức {appointment.serviceType === 'BHYT' ? 'khám BHYT' : 'khám dịch vụ'} được giữ nguyên.</p>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 mc-body text-rose-700">{error}</p>}
      {!slots && !error && <p role="status" className="mc-body text-slate-600">Đang tìm phòng còn tiếp nhận trong ca hiện tại…</p>}
      {slots?.length === 0 && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 mc-body text-amber-800">Chưa có chuyên khoa khác cùng hình thức khám còn chỗ offline trong ca đang tiếp nhận. Lịch hiện tại vẫn được giữ.</p>}
      <fieldset disabled={busy || !slots?.length} className="space-y-4">
        <label className="block mc-form-label font-semibold text-slate-800">
          Chuyên khoa đúng <span aria-hidden="true" className="text-rose-600">*</span>
          <FormSelect label="Chuyên khoa đúng" required className={selectClass} value={specialtyId} onChange={event => { setSpecialtyId(event.target.value); setSlotId(''); }}>
            <option value="">Chọn chuyên khoa</option>
            {specialties.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </FormSelect>
        </label>
        <label className="block mc-form-label font-semibold text-slate-800">
          Bác sĩ, phòng và khung giờ <span aria-hidden="true" className="text-rose-600">*</span>
          <FormSelect label="Bác sĩ, phòng và khung giờ" required disabled={!specialtyId} className={selectClass} value={slotId} onChange={event => setSlotId(event.target.value)}>
            <option value="">{specialtyId ? 'Chọn phòng còn chỗ' : 'Chọn chuyên khoa trước'}</option>
            {slots?.filter(slot => String(slot.specialtyId) === specialtyId).map(slot => <option key={slot.timeSlotId} value={slot.timeSlotId}>{[slot.rankName, slot.doctorName].filter(Boolean).join(' ')} · {slot.roomName} · {slot.startTime.slice(0, 5)}–{slot.endTime.slice(0, 5)} · Còn {slot.remainingCapacity} chỗ</option>)}
          </FormSelect>
        </label>
        {choice && (
          <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/40 p-4 mc-body">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="mc-caption text-slate-600">Phòng tiếp nhận</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{choice.roomName} · {choice.roomLocation}</dd>
              </div>
              <div className="min-w-0">
                <dt className="mc-caption text-slate-600">Phí khám dự kiến</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">{choice.price == null ? 'Chưa xác định' : money(choice.price)}</dd>
              </div>
            </dl>
            <CareCostBreakdown cost={choice} estimated flat />
            {!quote && <p role="status" className="border-t border-blue-200/80 pt-3 text-slate-600">Đang tính chênh lệch phí…</p>}
            {quote && (
              <div className="space-y-1.5 border-t border-blue-200/80 pt-3">
                <p>Đã thanh toán được bảo lưu: <strong className="tabular-nums">{money(quote.paidAmount)}</strong></p>
                {quote.targetFee == null ? (
                  <p className="text-amber-800">Chưa xác định phí mới nên chưa thể chuyển chuyên khoa.</p>
                ) : (
                  <>
                    <p>Cần thu thêm: <strong className="tabular-nums">{money(quote.additionalAmount ?? 0)}</strong></p>
                    <p>Cần hoàn: <strong className="tabular-nums">{money(quote.refundAmount ?? 0)}</strong></p>
                    <p className="mc-caption text-slate-600">Phiếu đã thu được giữ nguyên. Phần thu thêm phải thanh toán trước khi vào khám; phần chờ hoàn không chặn khám khi đã trả đủ phí mới.</p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
        <label className="block mc-form-label font-semibold text-slate-800">
          Lý do đổi chuyên khoa <span aria-hidden="true" className="text-rose-600">*</span>
          <textarea required maxLength={300} rows={3} className="mt-1.5 min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 mc-control-text transition-colors hover:enabled:border-slate-400 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:bg-slate-100" value={reason} onChange={event => setReason(event.target.value)} />
        </label>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <button type="button" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 mc-button-text font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50" onClick={reload}>
          <RefreshCw aria-hidden="true" className="size-4 shrink-0" />
          <span>Tải lại phòng</span>
        </button>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
          <button type="button" disabled={busy} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 mc-button-text font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50" onClick={onClose}>Hủy</button>
          <button type="submit" disabled={busy || !choice || !quote || quote.targetFee == null || !reason.trim()} className={`${receptionButton} inline-flex min-h-11 items-center justify-center mc-button-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600`}>{busy ? 'Đang chuyển chuyên khoa…' : 'Xác nhận đổi và check-in'}</button>
        </div>
      </div>
    </form>
  </ReceptionDialog>;
}
