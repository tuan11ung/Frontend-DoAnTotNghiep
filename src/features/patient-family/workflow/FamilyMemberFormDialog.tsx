'use client';

import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { FormSelect } from '@/src/shared/components/FormSelect';
import { PATIENT_MODAL_BODY, PATIENT_MODAL_FOOTER, PATIENT_MODAL_FORM, PATIENT_MODAL_GRID, PatientModal } from '@/src/shared/components/PatientModal';
import { RequiredMark } from '@/src/shared/components/RequiredMark';
import { inputClass, primaryClass, secondaryClass, selectClass } from '@/src/features/patient-profile/components/ProfileFields';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { FIELD_HINT, FIELD_LABEL } from '@/src/shared/styles/public-typography';
import { RELATIONSHIP_LABELS, type FamilyMemberFormData, type FamilyMemberSummary, type FamilyRelationship } from '../models/types/family.types';

interface FamilyMemberFormDialogProps {
  onClose: () => void;
  onSubmit: (data: FamilyMemberFormData) => void | Promise<void>;
  showNote: boolean;
  member?: FamilyMemberSummary;
  basicOnly?: boolean;
}

type FamilyDraft = Omit<FamilyMemberFormData, 'relationship' | 'gender'> & {
  relationship: FamilyRelationship | '';
  gender: FamilyMemberFormData['gender'] | '';
};

type FieldName = keyof FamilyDraft;
type FieldErrors = Partial<Record<FieldName, string>>;

const emptyDraft: FamilyDraft = {
  fullName: '', relationship: '', dob: '', gender: '', nationalId: '', phone: '', bhytNumber: '', address: '', note: '',
};
const phonePattern = /^(?:\+84|84|0)(?:3|5|7|8|9)\d{8}$/;
const fieldClass = `${inputClass} aria-invalid:border-rose-500`;

function FormField({ id, label, required = false, error, hint, children }: {
  id: string; label: string; required?: boolean; error?: string; hint?: string; children: ReactNode;
}) {
  // Có lỗi thì hiện lỗi thay cho gợi ý, để hai ô cùng hàng không bị lệch chiều cao quá nhiều.
  let note: ReactNode = null;
  if (error) {
    note = <p id={id + '-note'} className="text-xs font-medium leading-relaxed text-rose-700">{error}</p>;
  } else if (hint) {
    note = <p id={id + '-note'} className={FIELD_HINT}>{hint}</p>;
  }
  return <div className="min-w-0 space-y-1.5">
    <label htmlFor={id} className={`block ${FIELD_LABEL}`}>{label}{required && <RequiredMark />}</label>
    {children}
    {note}
  </div>;
}

/** Class của ô chọn: viền đỏ khi có lỗi, chữ nhạt khi chưa chọn. */
function selectClassFor(value: string, error: string | undefined): string {
  let result = selectClass;
  if (!value) result = '[&_[data-mc-dropdown-value]]:font-medium [&_[data-mc-dropdown-value]]:text-ink-muted';
  if (error) result = `${result} border-rose-500`;
  return result;
}

export function FamilyMemberFormDialog({ onClose, onSubmit, showNote, member, basicOnly = false }: FamilyMemberFormDialogProps) {
  const formId = useId();
  const editing = Boolean(member);
  const title = editing ? 'Chỉnh sửa hồ sơ người thân' : 'Thêm hồ sơ người thân';
  const [initialDraft] = useState<FamilyDraft>(() => member ? {
    ...emptyDraft,
    fullName: member.fullName, relationship: member.relationship, gender: member.gender,
    dob: member.dob ? formatDisplayDate(member.dob) : '',
    nationalId: basicOnly ? '' : member.nationalId,
    phone: basicOnly ? '' : member.phone ?? '',
    bhytNumber: member.bhytNumber ?? '', address: member.address ?? '', note: member.note ?? '',
  } : emptyDraft);
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  // Backend DOB validation requires a date strictly before today in Vietnam.
  const [latestBirthDate] = useState(() => dateInputIso(formatDisplayDate(new Date(Date.now() - 86_400_000))));
  const dirty = Object.keys(initialDraft).some(key => draft[key as FieldName] !== initialDraft[key as FieldName]);

  function update<K extends FieldName>(field: K, value: FamilyDraft[K]) {
    setDraft(current => ({ ...current, [field]: value }));
    setErrors(current => current[field] ? { ...current, [field]: undefined } : current);
    setError('');
  }

  function fieldId(field: FieldName): string {
    return formId + '-' + field;
  }

  function fieldProps(field: FieldName) {
    const id = fieldId(field);
    return { id, 'aria-invalid': Boolean(errors[field]), 'aria-describedby': id + '-note' };
  }

  function requestClose() {
    if (saving.current) return;
    if (dirty) setConfirmDiscard(true);
    else onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    const { relationship, gender } = draft;
    const fullName = draft.fullName.trim();
    const dob = dateInputIso(draft.dob);
    const nationalId = draft.nationalId.trim();
    const phone = draft.phone?.trim();
    const issues: FieldErrors = {};
    if (!fullName) issues.fullName = 'Vui lòng nhập họ và tên.';
    if (!relationship) issues.relationship = 'Vui lòng chọn mối quan hệ.';
    if (!dob) issues.dob = draft.dob ? 'Nhập ngày sinh hợp lệ theo định dạng DD/MM/YYYY.' : 'Vui lòng nhập ngày sinh.';
    else if (dob > latestBirthDate) issues.dob = 'Ngày sinh phải trước ngày hiện tại.';
    if (!gender) issues.gender = 'Vui lòng chọn giới tính.';
    if ((!editing || (basicOnly && nationalId)) && !/^\d{12}$/.test(nationalId)) issues.nationalId = 'Mã định danh cá nhân phải gồm 12 chữ số.';
    if ((!editing || basicOnly) && phone && !phonePattern.test(phone)) issues.phone = 'Nhập số điện thoại Việt Nam hợp lệ.';
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      requestAnimationFrame(() => document.getElementById(formId + '-' + first)?.focus());
      return;
    }
    if (!relationship || !gender) return;

    saving.current = true;
    setBusy(true);
    setError('');
    try {
      await onSubmit({
        fullName, relationship, gender, dob, nationalId, phone: phone || undefined,
        bhytNumber: draft.bhytNumber?.trim() || undefined,
        address: draft.address?.trim() || undefined,
        note: showNote ? draft.note?.trim() || undefined : undefined,
      });
      onClose();
    } catch (cause) {
      setError(editing && cause instanceof Error ? cause.message : 'Không thể lưu hồ sơ. Vui lòng kiểm tra lại thông tin hoặc thử lại.');
      requestAnimationFrame(() => document.getElementById(formId + '-submit-error')?.focus());
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  // Khi sửa, máy chủ chỉ trả về số đã che nên để trống nghĩa là giữ nguyên số cũ.
  const keepsHiddenValues = editing && basicOnly;
  let nationalIdHint = 'Trẻ em dùng mã định danh trên giấy khai sinh.';
  let nationalIdPlaceholder = 'Nhập 12 chữ số';
  let phoneHint: string | undefined;
  let phonePlaceholder = 'Nhập số điện thoại';
  if (keepsHiddenValues) {
    nationalIdHint = 'Để trống nếu không đổi. Đổi CCCD thì hồ sơ cần xác minh lại.';
    phoneHint = 'Để trống nếu không đổi.';
    if (member && member.nationalId) nationalIdPlaceholder = member.nationalId;
    if (member && member.phone) phonePlaceholder = member.phone;
  }

  return <>
    <PatientModal title={title} onClose={requestClose}>
      <form id={formId} noValidate aria-busy={busy} onSubmit={handleSubmit} className={PATIENT_MODAL_FORM}>
        <div className={`${PATIENT_MODAL_BODY} space-y-4`}>
          {error && <p id={formId + '-submit-error'} role="alert" tabIndex={-1} className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800">{error}</p>}
          <fieldset disabled={busy} className={PATIENT_MODAL_GRID}>
            <FormField id={fieldId('fullName')} label="Họ và tên" required error={errors.fullName}>
              <input {...fieldProps('fullName')} className={fieldClass} required autoComplete="off" maxLength={255}
                placeholder="VD: Trần Thị Mai" value={draft.fullName} onChange={event => update('fullName', event.target.value)} />
            </FormField>
            <FormField id={fieldId('relationship')} label="Quan hệ với chủ tài khoản" required error={errors.relationship}>
              <FormSelect id={fieldId('relationship')} label="Quan hệ với chủ tài khoản" floatingResults disabled={busy} required
                aria-describedby={fieldId('relationship') + '-note'} className={selectClassFor(draft.relationship, errors.relationship)}
                value={draft.relationship} onChange={event => update('relationship', event.target.value as FamilyDraft['relationship'])}>
                <option value="" hidden>Chọn mối quan hệ</option>
                {Object.entries(RELATIONSHIP_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </FormSelect>
            </FormField>
            <FormField id={fieldId('dob')} label="Ngày sinh" required error={errors.dob}>
              <DateInput id={fieldId('dob')} purpose="birth-date" value={draft.dob} onChange={value => update('dob', value)}
                max={latestBirthDate} invalid={Boolean(errors.dob)} describedBy={fieldId('dob') + '-note'} className={`${fieldClass} pr-11`} />
            </FormField>
            <FormField id={fieldId('gender')} label="Giới tính" required error={errors.gender}>
              <FormSelect id={fieldId('gender')} label="Giới tính" floatingResults disabled={busy} required
                aria-describedby={fieldId('gender') + '-note'} className={selectClassFor(draft.gender, errors.gender)}
                value={draft.gender} onChange={event => update('gender', event.target.value as FamilyDraft['gender'])}>
                <option value="" hidden>Chọn giới tính</option>
                <option value="MALE">Nam</option>
                <option value="FEMALE">Nữ</option>
                <option value="OTHER">Khác</option>
              </FormSelect>
            </FormField>
            <FormField id={fieldId('nationalId')} label="CCCD / Mã định danh" required={!editing} error={errors.nationalId} hint={nationalIdHint}>
              <input {...fieldProps('nationalId')} className={fieldClass} required={!editing} inputMode="numeric" maxLength={12}
                placeholder={nationalIdPlaceholder} value={draft.nationalId} onChange={event => update('nationalId', event.target.value)} />
            </FormField>
            <FormField id={fieldId('phone')} label="Số điện thoại" error={errors.phone} hint={phoneHint}>
              <input {...fieldProps('phone')} type="tel" className={fieldClass} placeholder={phonePlaceholder}
                value={draft.phone} onChange={event => update('phone', event.target.value)} />
            </FormField>
            <FormField id={fieldId('bhytNumber')} label="Mã thẻ BHYT">
              <input {...fieldProps('bhytNumber')} className={fieldClass} maxLength={20} placeholder="Nhập mã thẻ BHYT"
                value={draft.bhytNumber} onChange={event => update('bhytNumber', event.target.value.toUpperCase())} />
            </FormField>
            <FormField id={fieldId('address')} label="Địa chỉ cư trú">
              <input {...fieldProps('address')} className={fieldClass} maxLength={300} placeholder="Nhập địa chỉ cư trú"
                value={draft.address} onChange={event => update('address', event.target.value)} />
            </FormField>
            {showNote && <div className="min-[480px]:col-span-2">
              <FormField id={fieldId('note')} label="Tiền sử bệnh lý / Dị ứng thuốc">
                <textarea {...fieldProps('note')} rows={2} className={fieldClass} value={draft.note} onChange={event => update('note', event.target.value)} />
              </FormField>
            </div>}
          </fieldset>
        </div>
        <footer className={PATIENT_MODAL_FOOTER}>
          <button type="button" onClick={requestClose} disabled={busy} className={secondaryClass}>Hủy</button>
          <button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Đang lưu…' : 'Lưu hồ sơ'}</button>
        </footer>
      </form>
    </PatientModal>

    {confirmDiscard && <PatientModal title="Bỏ thông tin đang nhập?" size="confirm" onClose={() => setConfirmDiscard(false)}>
      <div className={PATIENT_MODAL_BODY}>
        <p className="text-base font-medium text-ink-muted">Thông tin bạn vừa nhập sẽ không được lưu.</p>
      </div>
      <footer className={PATIENT_MODAL_FOOTER}>
        <button type="button" className={secondaryClass} onClick={() => setConfirmDiscard(false)}>Tiếp tục nhập</button>
        <button type="button" className={primaryClass} onClick={onClose}>Bỏ thay đổi</button>
      </footer>
    </PatientModal>}
  </>;
}
