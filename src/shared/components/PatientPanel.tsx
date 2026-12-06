'use client';

import type { ReactNode } from 'react';
import { PatientProfileDropdown } from './PatientProfileDropdown';
import type { PatientProfileOption } from './PatientProfileSelector';

/** Dữ liệu chọn hồ sơ, cùng shape với `selector` của usePatientPortalProfiles. */
export interface PatientPanelProfiles {
  profiles?: PatientProfileOption[];
  selectedId?: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onChange: (id: string) => void;
}

/**
 * Khung chung của các màn bệnh nhân: header gồm tab gạch chân (trái) + dropdown hồ sơ (phải),
 * nội dung nằm gọn trong cùng một container.
 */
export function PatientPanel({ label, tabs, profiles, profileLabel = 'Hồ sơ khám', children, bodyClassName = 'p-4 sm:p-5' }: {
  label: string;
  tabs: ReactNode;
  profiles?: PatientPanelProfiles;
  profileLabel?: string;
  children: ReactNode;
  bodyClassName?: string;
}) {
  let body: ReactNode = children;
  if (profiles && profiles.error) {
    body = <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-rose-800">
      {profiles.error}
      {profiles.onRetry && <button type="button" onClick={profiles.onRetry}
        className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 bg-white px-3 font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600">Thử lại</button>}
    </div>;
  } else if (profiles && profiles.loading) {
    body = <p role="status" className="py-6 text-sm text-slate-500">Đang tải hồ sơ…</p>;
  }

  return <section aria-label={label} className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-col-reverse gap-3 border-b border-slate-200 px-4 pt-3 sm:px-5 lg:flex-row lg:items-end lg:justify-between">
      {tabs}
      {profiles && <div className="w-full min-w-0 lg:mb-2.5 lg:max-w-sm">
        <PatientProfileSelect profiles={profiles} label={profileLabel} />
      </div>}
    </div>
    <div className={bodyClassName}>{body}</div>
  </section>;
}

function PatientProfileSelect({ profiles, label }: { profiles: PatientPanelProfiles; label: string }) {
  const options = profiles.profiles ? profiles.profiles : [];
  const current = options.find(option => option.id === profiles.selectedId);
  const disabled = Boolean(profiles.loading || profiles.error);
  return <PatientProfileDropdown label={label} options={options} currentTarget={current} disabled={disabled}
    onSelectTarget={profile => profiles.onChange(profile.id)} />;
}
