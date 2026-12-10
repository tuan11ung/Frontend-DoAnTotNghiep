'use client';

import type { FC, ReactNode } from 'react';
import { DropdownMenu } from './DropdownMenu';
import { DropdownOption } from './DropdownOptions';

export interface PatientProfileChoice {
  id: string;
  name: string;
  relationship: string;
}

interface PatientProfileDropdownProps {
  label?: string;
  disabled?: boolean;
  /** Ô chọn cao cố định, tên dài bị cắt bằng "…". */
  fixedHeight?: boolean;
  options: PatientProfileChoice[];
  currentTarget?: PatientProfileChoice;
  onSelectTarget: (target: PatientProfileChoice) => void;
}

/** Một dòng: tên đậm (ink, 600), quan hệ trong ngoặc, chữ nhạt (ink-muted, 500). */
function TargetText({ target }: { target: PatientProfileChoice }): ReactNode {
  // Lựa chọn "Gia đình" không có quan hệ nên chỉ hiện tên.
  if (!target.relationship) {
    return <span className="font-semibold text-ink">{target.name}</span>;
  }
  return <>
    <span className="font-semibold text-ink">{target.name}</span>
    <span className="font-medium text-ink-muted"> ({target.relationship})</span>
  </>;
}

export const PatientProfileDropdown: FC<PatientProfileDropdownProps> = ({
  label = 'Chọn hồ sơ',
  disabled = false,
  fixedHeight = false,
  options,
  currentTarget,
  onSelectTarget,
}) => {
  let selectedId = '';
  let triggerValue: ReactNode = 'Chọn người khám';
  if (currentTarget) {
    selectedId = currentTarget.id;
    triggerValue = <TargetText target={currentTarget} />;
  }

  // Ô chọn trong form đặt lịch cao bằng các ô khác; nơi khác giữ chiều cao mặc định.
  let triggerClass = 'rounded-xl [&_[data-mc-dropdown-value]]:max-w-none';
  if (fixedHeight) {
    triggerClass = 'h-15 rounded-xl [&_[data-mc-dropdown-value]]:max-w-none [&_[data-mc-dropdown-value]]:truncate';
  }

  return (
    <DropdownMenu label={label} value={triggerValue} disabled={disabled || options.length === 0}
      hideTriggerLabel radioMenu showShadow={false} triggerClassName={triggerClass}>
      {(close) => options.map((option) => {
        const selected = option.id === selectedId;
        return <DropdownOption key={option.id} role="menuitemradio" aria-checked={selected} aria-pressed={undefined}
          selected={selected} autoFocus={selected} label={<TargetText target={option} />}
          onClick={() => {
            close();
            if (!selected) {
              onSelectTarget(option);
            }
          }} />;
      })}
    </DropdownMenu>
  );
};
