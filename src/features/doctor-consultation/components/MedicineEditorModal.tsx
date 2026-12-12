'use client';
import { handleClinicalTextKeyDown } from '../clinical-text-shortcuts';

import { useId, useRef, useState, type FormEvent } from 'react';
import { DetailModal } from '@/src/shared/components/DetailModal';
import { RecordStyleProvider } from '@/src/shared/components/RecordStyleProvider';
import { RequiredMark } from '@/src/shared/components/RequiredMark';
import { clinicalButton, clinicalField } from './clinical-ui';

export interface PrescriptionItem {
  hospitalMedicineId: number;
  medicineName: string;
  route?: string | null;
  quantity: number;
  dosage: string;
  usageInstruction: string;
  durationDays: number;
  total: number | null;
}

const labels = { quantity: 'Số lượng', durationDays: 'Số ngày', dosage: 'Liều dùng', usageInstruction: 'Hướng dẫn sử dụng' } as const;
type Field = keyof typeof labels;

export function MedicineEditorModal({ initial, patientName, editing, disabled, allergyReasons, onSave, onClose }: {
  initial: PrescriptionItem;
  patientName: string;
  editing: boolean;
  disabled: boolean;
  allergyReasons: string[];
  onSave: (item: PrescriptionItem) => void;
  onClose: () => void;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(true);
  const [fields, setFields] = useState({ quantity: String(initial.quantity), durationDays: String(initial.durationDays), dosage: initial.dosage, usageInstruction: initial.usageInstruction });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  function submit(event: FormEvent) {
    event.preventDefault();
    if (disabled || allergyReasons.length || !open) return;
    const nextErrors: Partial<Record<Field, string>> = {};
    for (const key of ['quantity', 'durationDays'] as const) {
      const value = Number(fields[key]);
      if (!fields[key].trim() || !Number.isSafeInteger(value) || value < 1 || value > 2147483647) nextErrors[key] = `${labels[key]} phải là số nguyên từ 1 đến 2147483647.`;
    }
    if (!fields.dosage.trim()) nextErrors.dosage = 'Nhập liều dùng.';
    else if (fields.dosage.length > 255) nextErrors.dosage = 'Liều dùng tối đa 255 ký tự.';
    if (fields.usageInstruction.length > 300) nextErrors.usageInstruction = 'Hướng dẫn sử dụng tối đa 300 ký tự.';
    setErrors(nextErrors);
    const first = (Object.keys(labels) as Field[]).find(key => nextErrors[key]);
    if (first) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onSave({ ...initial, quantity: Number(fields.quantity), durationDays: Number(fields.durationDays), dosage: fields.dosage.trim(), usageInstruction: fields.usageInstruction.trim() });
    setOpen(false);
  }
  return <RecordStyleProvider>
    <DetailModal title={editing ? 'Sửa thuốc' : 'Thêm thuốc'} open={open} onClose={() => setOpen(false)} onAfterClose={onClose}
      panelClassName="record-modal-short [--record-header:#000]!">
      <form ref={formRef} noValidate onSubmit={submit} className="space-y-5">
        <p className="break-words">Đang khám cho bệnh nhân <strong>{patientName}</strong></p>
        <div className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <h3 className="break-words font-bold">{initial.medicineName}</h3>
          {initial.total != null && <p className="text-slate-500">Tồn kho: {initial.total.toLocaleString('vi-VN')}</p>}
        </div>
        <p className="text-slate-500"><span aria-hidden="true" className="text-rose-600">*</span> là thông tin bắt buộc</p>
        {allergyReasons.map(reason => <p key={reason} role="alert" className="text-rose-700">{reason}</p>)}
        <fieldset disabled={disabled || !open} className="grid gap-4 sm:grid-cols-2">
          {(Object.keys(labels) as Field[]).map(key => {
            const numeric = key === 'quantity' || key === 'durationDays';
            return <div key={key} className={numeric ? '' : 'sm:col-span-2'}>
              <label htmlFor={`${id}-${key}`} className="block font-semibold">{labels[key]}{key !== 'usageInstruction' && <RequiredMark/>}</label>
              {numeric ? <input id={`${id}-${key}`} name={key} autoFocus={key === 'quantity'} required
                type="number" min={1} step={1} max={2147483647}
                aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
                className={`${clinicalField} focus-visible:outline-2 focus-visible:outline-primary-pressed`}
                value={fields[key]} onChange={event => {
                  setFields(current => ({ ...current, [key]: event.target.value }));
                  setErrors(current => ({ ...current, [key]: undefined }));
                }} /> : <textarea id={`${id}-${key}`} name={key} required={key === 'dosage'} rows={2}
                  maxLength={key === 'dosage' ? 255 : 300} onKeyDown={handleClinicalTextKeyDown}
                  aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
                  className={`${clinicalField} focus-visible:outline-2 focus-visible:outline-primary-pressed`}
                  value={fields[key]} onChange={event => {
                    setFields(current => ({ ...current, [key]: event.target.value }));
                    setErrors(current => ({ ...current, [key]: undefined }));
                  }} />}
              {errors[key] && <p id={`${id}-${key}-error`} role="alert" className="mt-1 text-rose-700">{errors[key]}</p>}
            </div>;
          })}
        </fieldset>
        {initial.total != null && Number(fields.quantity) > initial.total && <p role="status" className="text-amber-800">Số lượng kê vượt tồn kho ({initial.total}); cần thông báo người bệnh.</p>}
        <p className="text-slate-500">Enter để lưu thuốc vào bản nháp. Alt+Enter để xuống dòng. Đơn thuốc được lưu khi hoàn tất lượt khám.</p>
        <footer className="flex justify-end gap-3 border-t border-slate-200">
          <button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold focus-visible:outline-2 focus-visible:outline-primary-pressed">Hủy</button>
          <button data-clinical-save type="submit" disabled={disabled || !open || allergyReasons.length > 0} className={`${clinicalButton} min-h-11 focus-visible:outline-2 focus-visible:outline-primary-pressed`}>Lưu</button>
        </footer>
      </form>
    </DetailModal>
  </RecordStyleProvider>;
}
