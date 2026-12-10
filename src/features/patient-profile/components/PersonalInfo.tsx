'use client';

import { useState } from 'react';
import { LockKeyhole, Pencil } from 'lucide-react';
import { businessNow } from '@/src/shared/lib/business-time';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { DATA_LABEL, DATA_VALUE, PANEL_TITLE } from '@/src/shared/styles/public-typography';
import type { PersonalProfile, ProfileInput } from '../profile.types';
import { ChangePasswordDialog } from './ChangePasswordDialog';
import { EditPersonalDialog } from './EditPersonalDialog';
import { Feedback, primaryClass, secondaryClass } from './ProfileFields';

const genderLabels = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' };
const EMPTY_VALUE_TEXT = 'Chưa cập nhật';

/** Modal đang mở (giống một enum trong Java), null = không mở modal nào. */
type OpenDialog = 'edit' | 'password' | null;

/** Tính tuổi từ ngày sinh dạng yyyy-MM-dd; trả về null nếu ngày sinh không hợp lệ. */
function ageFromDob(dob: string): number | null {
  const [year, month, day] = dob.split('-').map(Number);
  if (!year || !month || !day) {
    return null;
  }
  const today = businessNow();
  let age = today.getFullYear() - year;
  const monthNow = today.getMonth() + 1;
  const birthdayNotYetThisYear = monthNow < month || (monthNow === month && today.getDate() < day);
  if (birthdayNotYetThisYear) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

/** Lấy tối đa hai chữ cái đầu của hai từ cuối trong họ tên để làm ảnh đại diện. */
function initialsOf(fullName: string): string {
  const words = fullName.trim().split(/\s+/);
  const lastTwoWords = words.slice(-2);
  return lastTwoWords.map(word => word[0]).join('');
}

/** Một cặp nhãn - giá trị trong thẻ thông tin cá nhân. */
function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  const hasValue = Boolean(value);
  return <div className="min-w-0">
    <dt className={DATA_LABEL}>{label}</dt>
    <dd className={`mt-0.5 wrap-anywhere ${hasValue ? DATA_VALUE : DATA_LABEL}`}>{hasValue ? value : EMPTY_VALUE_TEXT}</dd>
  </div>;
}

/** Thẻ cột trái: ảnh đại diện + thông tin cá nhân, nút Chỉnh sửa / Đổi mật khẩu ở chân thẻ. */
export function PersonalInfo({ profile, onSave }: { profile: PersonalProfile; onSave: (input: ProfileInput) => Promise<void> }) {
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [success, setSuccess] = useState('');

  function openDialog(next: OpenDialog) {
    setSuccess('');
    setDialog(next);
  }

  async function save(input: ProfileInput) {
    await onSave(input);
    setSuccess('Đã cập nhật thông tin cá nhân.');
  }

  const age = ageFromDob(profile.dob);
  const genderText = genderLabels[profile.gender];
  const identityFacts = age !== null ? `${genderText}, ${age} tuổi` : genderText;

  return <section id="personal" aria-labelledby="personal-heading" className="scroll-mt-24 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-card">
    <div className="border-b border-slate-200 p-5 text-center sm:p-6">
      <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-primary text-3xl font-bold text-white" aria-hidden="true">{initialsOf(profile.fullName)}</div>
      <h2 id="personal-heading" className={`mt-4 break-words ${PANEL_TITLE}`}>{profile.fullName}</h2>
      <p className={`mt-1 ${DATA_LABEL}`}>{identityFacts}</p>
    </div>
    <Feedback success={success} />
    <dl className="space-y-4 p-5 sm:p-6">
      <InfoRow label="Số điện thoại" value={profile.maskedPhone} />
      <InfoRow label="Email" value={profile.email} />
      <div className="grid grid-cols-2 gap-4">
        <InfoRow label="Ngày sinh" value={formatDisplayDate(profile.dob)} />
        <InfoRow label="Giới tính" value={genderText} />
      </div>
      <InfoRow label="Số CCCD" value={profile.maskedNationalId} />
      <InfoRow label="Mã thẻ BHYT" value={profile.insuranceNo} />
      <InfoRow label="Địa chỉ" value={profile.address} />
    </dl>
    <footer className="flex flex-col gap-3 border-t border-slate-200 p-5 sm:p-6">
      <button type="button" aria-haspopup="dialog" className={`w-full ${primaryClass}`} onClick={() => openDialog('edit')}><Pencil aria-hidden="true" className="size-4" />Chỉnh sửa thông tin</button>
      <button type="button" aria-haspopup="dialog" className={`w-full ${secondaryClass}`} onClick={() => openDialog('password')}><LockKeyhole aria-hidden="true" className="size-4" />Đổi mật khẩu</button>
    </footer>
    {dialog === 'edit' && <EditPersonalDialog profile={profile} onClose={() => setDialog(null)} onSave={save} />}
    {dialog === 'password' && <ChangePasswordDialog onClose={() => setDialog(null)} />}
  </section>;
}
