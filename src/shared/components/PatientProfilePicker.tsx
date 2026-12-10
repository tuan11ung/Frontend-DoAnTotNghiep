'use client';

import type { ReactNode } from 'react';
import { BODY_TEXT, BUTTON_OUTLINE } from '@/src/shared/styles/public-typography';
import { PatientProfileDropdown } from './PatientProfileDropdown';
import type { PatientProfileOption } from './PatientProfileSelector';

/** Dữ liệu chọn hồ sơ, cùng shape với `selector` của usePatientPortalProfiles. */
export interface PatientProfileSelection {
  profiles?: PatientProfileOption[];
  selectedId?: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}

/** Dropdown chọn hồ sơ, đặt ở ô actions của PageHeader. */
export function PatientProfilePicker({ selection, onChange, label = 'Hồ sơ khám' }: {
  selection: PatientProfileSelection;
  onChange: (id: string) => void;
  label?: string;
}) {
  let options: PatientProfileOption[] = [];
  if (selection.profiles) {
    options = selection.profiles;
  }
  const current = options.find(option => option.id === selection.selectedId);
  const disabled = Boolean(selection.loading || selection.error);
  return <div className="w-full min-w-0 sm:w-80">
    <PatientProfileDropdown label={label} options={options} currentTarget={current} disabled={disabled}
      onSelectTarget={profile => onChange(profile.id)} />
  </div>;
}

/** Nội dung của trang theo hồ sơ: báo đang tải / lỗi / chưa có hồ sơ, đủ dữ liệu thì vẽ children. */
export function PatientProfileGate({ selection, children }: { selection: PatientProfileSelection; children: ReactNode }) {
  if (selection.error) {
    return <div role="alert" className="flex flex-wrap items-center gap-3 text-base font-medium text-rose-800">
      {selection.error}
      {selection.onRetry && <button type="button" onClick={selection.onRetry} className={BUTTON_OUTLINE}>Thử lại</button>}
    </div>;
  }
  if (selection.loading) {
    return <p role="status" className={`py-6 ${BODY_TEXT}`}>Đang tải hồ sơ…</p>;
  }
  if (!selection.selectedId) {
    return <p role="status" className={`py-6 ${BODY_TEXT}`}>Chưa có hồ sơ được cấp quyền truy cập.</p>;
  }
  return <>{children}</>;
}
