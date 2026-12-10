'use client';

import { useState, type FormEvent } from 'react';
import { DateInput, dateInputIso } from '@/src/shared/components/DateInput';
import { FormSelect } from '@/src/shared/components/FormSelect';
import { PATIENT_MODAL_BODY, PATIENT_MODAL_FOOTER, PATIENT_MODAL_FORM, PATIENT_MODAL_GRID, PatientModal } from '@/src/shared/components/PatientModal';
import { businessNow } from '@/src/shared/lib/business-time';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type { PersonalProfile, ProfileInput } from '../profile.types';
import { Feedback, Field, inputClass, primaryClass, secondaryClass, selectClass } from './ProfileFields';

const phonePattern = /^(?:\+84|84|0)[35789]\d{8}$/;

/** Đọc một ô trong form dưới dạng chuỗi đã cắt khoảng trắng; ô không tồn tại trả về chuỗi rỗng. */
function readText(form: FormData, name: string): string {
  const value = form.get(name);
  if (typeof value === 'string') {
    return value.trim();
  }
  return '';
}

/** Giá trị null từ máy chủ được thay bằng chuỗi fallback. */
function textOr(value: string | null | undefined, fallback: string): string {
  if (value) {
    return value;
  }
  return fallback;
}

/** Trả về câu báo lỗi đầu tiên, hoặc chuỗi rỗng nếu dữ liệu hợp lệ. */
function validate(input: ProfileInput): string {
  const today = businessNow().toLocaleDateString('en-CA');
  if (!input.fullName || input.fullName.length > 255 || !input.dob || input.dob >= today) {
    return 'Vui lòng nhập họ tên hợp lệ và ngày sinh trước hôm nay.';
  }
  if (input.nationalId && !/^\d{12}$/.test(input.nationalId)) {
    return 'CCCD phải gồm đúng 12 chữ số.';
  }
  if (input.phone && !phonePattern.test(input.phone)) {
    return 'Số điện thoại không đúng định dạng.';
  }
  return '';
}

function latestAllowedBirthDate(): string {
  const day = businessNow();
  day.setDate(day.getDate() - 1);
  return day.toLocaleDateString('en-CA');
}

export function EditPersonalDialog({ profile, onClose, onSave }: {
  profile: PersonalProfile;
  onClose: () => void;
  onSave: (input: ProfileInput) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dob, setDob] = useState(formatDisplayDate(profile.dob));
  const [latestBirthDate] = useState(latestAllowedBirthDate);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = new FormData(event.currentTarget);
    const nationalId = readText(form, 'nationalId');
    const phone = readText(form, 'phone').replace(/[\s.-]/g, '');
    const address = readText(form, 'address');
    const insuranceNo = readText(form, 'insuranceNo');
    const input: ProfileInput = {
      fullName: readText(form, 'fullName'),
      dob: dateInputIso(dob),
      gender: readText(form, 'gender') as ProfileInput['gender'],
      address: address === '' ? null : address,
      insuranceNo: insuranceNo === '' ? null : insuranceNo,
      nationalId: nationalId === '' ? undefined : nationalId,
      phone: phone === '' ? undefined : phone,
    };

    const problem = validate(input);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError('');
    try {
      await onSave(input);
      onClose();
    } catch (cause) {
      if (cause instanceof Error) {
        setError(cause.message);
      } else {
        setError('Không thể lưu thông tin. Vui lòng thử lại.');
      }
      setBusy(false);
    }
  }

  function close() {
    if (!busy) onClose();
  }

  return <PatientModal title="Chỉnh sửa thông tin cá nhân" onClose={close}>
    <form onSubmit={submit} className={PATIENT_MODAL_FORM}>
      <div className={`${PATIENT_MODAL_BODY} space-y-4`}>
        <Feedback error={error} />
        <fieldset disabled={busy} className={PATIENT_MODAL_GRID}>
          <Field label="Họ và tên" id="fullName" required>
            <input id="fullName" name="fullName" autoComplete="name" required maxLength={255} defaultValue={profile.fullName} className={inputClass} />
          </Field>
          <Field label="Ngày sinh" id="dob" required>
            <DateInput id="dob" purpose="birth-date" value={dob} onChange={setDob} max={latestBirthDate} className={`${inputClass} pr-11`} />
          </Field>
          <Field label="Giới tính" id="gender" required>
            <FormSelect label="Giới tính" id="gender" name="gender" floatingResults defaultValue={profile.gender} disabled={busy} className={selectClass}>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
              <option value="OTHER">Khác</option>
            </FormSelect>
          </Field>
          <Field label="CCCD" id="nationalId">
            <input id="nationalId" name="nationalId" inputMode="numeric" maxLength={12} placeholder={textOr(profile.maskedNationalId, 'Nhập 12 chữ số')} className={inputClass} />
          </Field>
          <Field label="Điện thoại" id="phone">
            <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={20} placeholder={textOr(profile.maskedPhone, 'Nhập số điện thoại')} className={inputClass} />
          </Field>
          <Field label="Email" id="email">
            <input id="email" type="email" autoComplete="email" readOnly value={textOr(profile.email, '')} placeholder="Chưa cập nhật" className={`${inputClass} bg-slate-100! text-ink-muted!`} />
          </Field>
          <Field label="Số thẻ BHYT" id="insuranceNo">
            <input id="insuranceNo" name="insuranceNo" maxLength={20} defaultValue={textOr(profile.insuranceNo, '')} className={inputClass} />
          </Field>
          <Field label="Địa chỉ" id="address">
            <input id="address" name="address" autoComplete="street-address" maxLength={300} defaultValue={textOr(profile.address, '')} className={inputClass} />
          </Field>
        </fieldset>
      </div>
      <footer className={PATIENT_MODAL_FOOTER}>
        <button type="button" disabled={busy} className={secondaryClass} onClick={close}>Hủy</button>
        <button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
      </footer>
    </form>
  </PatientModal>;
}
