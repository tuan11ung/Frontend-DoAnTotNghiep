'use client';

import Link from 'next/link';
import { ChevronRight, Edit2, Trash2 } from 'lucide-react';
import { ACCENT_LABEL, BODY_SMALL, DATA_LABEL, ITEM_TITLE } from '@/src/shared/styles/public-typography';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { RELATIONSHIP_LABELS, type FamilyMemberSummary } from '../models/types/family.types';

interface FamilyMemberCardProps {
  member: FamilyMemberSummary;
  onEdit?: () => void;
  onDelete: () => void;
}

export function FamilyMemberCard({ member, onEdit, onDelete }: FamilyMemberCardProps) {
  const relationshipText = RELATIONSHIP_LABELS[member.relationship] || 'Người thân';
  const genderText = member.gender === 'MALE' ? 'Nam' : member.gender === 'FEMALE' ? 'Nữ' : 'Khác';
  const facts: [string, string][] = [
    ['Giới tính', genderText],
    ['Ngày sinh', member.dob ? formatDisplayDate(member.dob) : 'Chưa cập nhật'],
    ['Mã BHYT', member.bhytNumber || 'Chưa cập nhật'],
    ['Số điện thoại', member.phone || 'Chưa cập nhật'],
  ];

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 pt-1">
          <h3 className={`wrap-anywhere ${ITEM_TITLE}`}>{member.fullName}</h3>
          <span className="rounded-md bg-tint px-2 py-0.5 text-xs leading-4 font-semibold text-primary">
            {relationshipText}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onEdit && (
            <button
              onClick={onEdit}
              type="button"
              className="grid size-10 cursor-pointer place-items-center rounded-lg text-ink-muted hover:bg-tint hover:text-primary-pressed"
              title="Chỉnh sửa thông tin"
              aria-label="Chỉnh sửa thông tin"
            >
              <Edit2 className="size-4" aria-hidden="true" />
            </button>
          )}
          <button
            onClick={onDelete}
            type="button"
            className="grid size-10 cursor-pointer place-items-center rounded-lg text-ink-muted hover:bg-rose-50 hover:text-rose-700"
            title="Gỡ hồ sơ"
            aria-label="Gỡ hồ sơ"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        {facts.map(([label, value]) => <div key={label} className="min-w-0"><dt className={DATA_LABEL}>{label}</dt><dd className="mt-0.5 wrap-anywhere text-sm font-medium text-ink">{value}</dd></div>)}
      </dl>
      {member.note && (
        <p className={`mt-3 wrap-anywhere ${BODY_SMALL}`}>
          <span className="font-semibold text-ink">Tiền sử / Ghi chú: </span>{member.note}
        </p>
      )}
      <Link
        href={`/patient/family/${member.id}/health`}
        className={`mt-2 inline-flex min-h-10 items-center gap-1 hover:text-primary-pressed hover:underline ${ACCENT_LABEL}`}
      >
        Tiền sử và dị ứng<ChevronRight aria-hidden="true" className="size-4" />
      </Link>
    </article>
  );
}
