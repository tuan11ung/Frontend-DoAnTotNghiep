'use client';

import Link from 'next/link';
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ChevronDown, Info, LoaderCircle, Pencil, UserRoundPlus, X } from 'lucide-react';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { Modal } from '@/src/shared/components/Modal';
import { PrimaryActionButton } from '@/src/shared/components/PrimaryActionButton';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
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
const fieldClass = 'min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-medium text-ink outline-none transition-colors placeholder:text-ink-muted hover:border-slate-400 focus:border-primary focus:ring-2 focus:ring-tint-border aria-invalid:border-rose-500 disabled:cursor-not-allowed disabled:bg-slate-100 sm:text-sm';
const dismissClass = 'inline-flex min-h-11 items-center justify-center rounded-lg border border-navy bg-white px-4 text-sm font-bold text-navy hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy enabled:cursor-pointer disabled:opacity-50';

function FormField({ id, label, required, error, children }: {
  id: string; label: string; required?: boolean; error?: string; children: ReactNode;
}) {
  return <div className="min-w-0 space-y-1.5">
    <label htmlFor={id} className="block text-sm font-semibold text-ink">
      {label}{required && <span aria-hidden="true" className="text-rose-600"> *</span>}
    </label>
    {children}
    {error && <p id={id + '-error'} className="text-xs font-medium leading-5 text-rose-700">{error}</p>}
  </div>;
}

export function FamilyMemberFormDialog({ onClose, onSubmit, showNote, member, basicOnly = false }: FamilyMemberFormDialogProps) {
  const formId = useId();
  const editing = Boolean(member);
  const title = editing ? 'Sửa hồ sơ người thân' : 'Thêm hồ sơ người thân';
  const HeaderIcon = editing ? Pencil : UserRoundPlus;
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
  const [optionalOpen, setOptionalOpen] = useState(() => Boolean(member?.phone || member?.bhytNumber || member?.address || (showNote && member?.note)));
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

  function fieldProps(field: FieldName, helperId?: string) {
    const id = formId + '-' + field;
    return {
      id,
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': [helperId, errors[field] && id + '-error'].filter(Boolean).join(' ') || undefined,
    };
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
      if (issues.phone) setOptionalOpen(true);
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

  const descriptionId = formId + '-description';
  const identityHelpId = formId + '-identity-help';
  const optionalId = formId + '-optional';

  return <>
    <Modal open onClose={requestClose} dismissible={!busy && !confirmDiscard}
      aria-label={title} aria-describedby={descriptionId}
      panelClassName="max-h-[calc(100dvh-2rem)] max-w-[550px] sm:max-h-[90dvh]">
      <header className="flex shrink-0 items-start gap-3 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-tint text-primary">
          <HeaderIcon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl leading-snug font-bold text-ink">{title}</h2>
          <p id={descriptionId} className="mt-1 text-sm font-medium text-ink-muted">{editing ? 'Cập nhật thông tin thành viên gia đình.' : 'Quản lý hồ sơ và đặt lịch khám cho người thân.'}</p>
        </div>
        <button type="button" aria-label="Đóng" onClick={requestClose} disabled={busy}
          className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary enabled:cursor-pointer disabled:opacity-50">
          <X aria-hidden="true" className="size-5" />
        </button>
      </header>

      <form id={formId} noValidate aria-busy={busy} onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
          {error && <p id={formId + '-submit-error'} role="alert" tabIndex={-1} className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800">{error}</p>}
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <section aria-labelledby={formId + '-personal'} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 id={formId + '-personal'} className="text-base font-semibold text-ink">Thông tin cá nhân</h3>
                <span className="text-xs font-medium text-ink-muted"><span className="text-rose-600">*</span> Bắt buộc</span>
              </div>
              <FormField id={fieldProps('fullName').id} label="Họ và tên" required error={errors.fullName}>
                <input {...fieldProps('fullName')} className={fieldClass} required autoComplete="off" maxLength={255}
                  placeholder="VD: Trần Thị Mai" value={draft.fullName} onChange={event => update('fullName', event.target.value)} />
              </FormField>
              <FormField id={fieldProps('relationship').id} label="Quan hệ với chủ tài khoản" required error={errors.relationship}>
                <select {...fieldProps('relationship')} required value={draft.relationship}
                  className={fieldClass + (draft.relationship ? '' : ' text-ink-muted')}
                  onChange={event => update('relationship', event.target.value as FamilyDraft['relationship'])}>
                  <option value="" disabled>Chọn mối quan hệ</option>
                  {Object.entries(RELATIONSHIP_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </FormField>
              <div className="grid gap-3 min-[480px]:grid-cols-2">
                <FormField id={fieldProps('dob').id} label="Ngày sinh" required error={errors.dob}>
                  <DateInput id={fieldProps('dob').id} purpose="birth-date" value={draft.dob} onChange={value => update('dob', value)}
                    max={latestBirthDate} invalid={Boolean(errors.dob)} describedBy={fieldProps('dob')['aria-describedby']}
                    className={fieldClass + ' pr-11'} />
                </FormField>
                <FormField id={fieldProps('gender').id} label="Giới tính" required error={errors.gender}>
                  <select {...fieldProps('gender')} required value={draft.gender} className={fieldClass + (draft.gender ? '' : ' text-ink-muted')}
                    onChange={event => update('gender', event.target.value as FamilyDraft['gender'])}>
                    <option value="" disabled>Chọn giới tính</option>
                    <option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option>
                  </select>
                </FormField>
              </div>
            </section>

            <section aria-labelledby={formId + '-identity'} className="space-y-3 border-t border-slate-200 pt-5">
              <h3 id={formId + '-identity'} className="text-base font-semibold text-ink">Thông tin định danh</h3>
              <FormField id={fieldProps('nationalId').id} label="CCCD / Mã định danh cá nhân" required={!editing} error={errors.nationalId}>
                <input {...fieldProps('nationalId', identityHelpId)} className={fieldClass} required={!editing} inputMode="numeric" maxLength={12}
                  placeholder={basicOnly && member?.nationalId ? member.nationalId : "Nhập 12 chữ số"} value={draft.nationalId} onChange={event => update('nationalId', event.target.value)} />
                <p id={identityHelpId} className="text-xs font-medium leading-5 text-ink-muted">{editing && basicOnly ? 'Để trống để giữ CCCD hiện tại. Nếu đổi CCCD, hồ sơ cần được xác minh lại.' : 'Trẻ em sử dụng mã định danh cá nhân trên giấy khai sinh.'}</p>
              </FormField>
              {!editing && <p className="flex items-start gap-2 text-xs font-medium leading-5 text-ink-muted">
                <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                Mã định danh được dùng để đối chiếu với hồ sơ đã có trên hệ thống.
              </p>}
            </section>

            <section className="border-t border-slate-200 pt-3">
              <h3>
                <button type="button" aria-expanded={optionalOpen} aria-controls={optionalId}
                  onClick={() => setOptionalOpen(open => !open)}
                  className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md py-2 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-primary enabled:cursor-pointer">
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-base font-semibold text-ink">Thông tin bổ sung</span>
                      <span className="text-xs font-medium text-ink-muted">Không bắt buộc</span>
                    </span>
                    {!optionalOpen && <span className="mt-1 block text-xs font-medium leading-5 text-ink-muted">Số điện thoại, mã thẻ BHYT và địa chỉ cư trú.</span>}
                  </span>
                  <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-ink-muted ${optionalOpen ? 'rotate-180' : ''}`} />
                </button>
              </h3>
              <div id={optionalId} hidden={!optionalOpen} className="mt-3 space-y-3">
                <div className="grid gap-3 min-[480px]:grid-cols-2">
                  <FormField id={fieldProps('phone').id} label="Số điện thoại" error={errors.phone}>
                    <input {...fieldProps('phone', editing && basicOnly ? formId + '-phone-help' : undefined)} type="tel" className={fieldClass}
                      placeholder={basicOnly && member?.phone ? member.phone : 'Nhập số điện thoại'}
                      value={draft.phone} onChange={event => update('phone', event.target.value)} />
                    {editing && basicOnly && <p id={formId + '-phone-help'} className="text-xs font-medium leading-5 text-ink-muted">Để trống để giữ số điện thoại hiện tại.</p>}
                  </FormField>
                  <FormField id={fieldProps('bhytNumber').id} label="Mã thẻ BHYT">
                    <input {...fieldProps('bhytNumber')} className={fieldClass} maxLength={20} placeholder="Nhập mã thẻ BHYT"
                      value={draft.bhytNumber} onChange={event => update('bhytNumber', event.target.value.toUpperCase())} />
                  </FormField>
                </div>
                <FormField id={fieldProps('address').id} label="Địa chỉ cư trú">
                  <input {...fieldProps('address')} className={fieldClass} maxLength={300} placeholder="Nhập địa chỉ cư trú"
                    value={draft.address} onChange={event => update('address', event.target.value)} />
                </FormField>
                {showNote && <FormField id={fieldProps('note').id} label="Tiền sử bệnh lý / Dị ứng thuốc">
                  <textarea {...fieldProps('note')} rows={2} className={fieldClass} value={draft.note}
                    onChange={event => update('note', event.target.value)} />
                </FormField>}
              </div>
            </section>
            {member && basicOnly && <Link href={`/patient/family/${member.id}/health`}
              className="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
              onClick={event => { if (saving.current) event.preventDefault(); }}>
              Quản lý tiền sử & dị ứng của người thân <span aria-hidden="true" className="ml-1">→</span>
            </Link>}
          </fieldset>
        </div>

        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 px-4 py-3 sm:gap-3 sm:px-6 sm:py-4">
          <button type="button" onClick={requestClose} disabled={busy} className={dismissClass}>Hủy</button>
          <button type="submit" disabled={busy}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-navy px-4 text-sm font-bold text-white hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary enabled:cursor-pointer disabled:opacity-60">
            {busy && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
            {busy ? 'Đang lưu…' : editing ? 'Cập nhật' : 'Lưu hồ sơ'}
          </button>
        </footer>
      </form>
    </Modal>

    {confirmDiscard && <Modal open onClose={() => setConfirmDiscard(false)} size="md"
      aria-label="Bỏ hồ sơ đang nhập?" aria-describedby={formId + '-discard-description'}>
      <div className="space-y-3 p-5">
        <h2 className="text-xl leading-snug font-bold text-ink">Bỏ hồ sơ đang nhập?</h2>
        <p id={formId + '-discard-description'} className="text-sm font-medium text-ink-muted">Thông tin bạn vừa nhập sẽ không được lưu.</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={dismissClass} onClick={() => setConfirmDiscard(false)}>Tiếp tục nhập</button>
          <PrimaryActionButton onClick={onClose}>Bỏ hồ sơ</PrimaryActionButton>
        </div>
      </div>
    </Modal>}
  </>;
}
