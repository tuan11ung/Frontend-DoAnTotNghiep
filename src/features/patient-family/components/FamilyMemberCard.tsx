'use client';

import { useRouter } from 'next/navigation';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { RowActionMenu } from '@/src/shared/components/RowActionMenu';
import { BODY_SMALL } from '@/src/shared/styles/public-typography';
import { RELATIONSHIP_LABELS, type FamilyMemberSummary } from '../models/types/family.types';

interface FamilyMemberCardProps {
  member: FamilyMemberSummary;
  onEdit: () => void;
  onRemove: () => void;
}

/** Một dòng người thân (kiểu Stitch): tên + badge quan hệ + ngày sinh, menu "..." ở bên phải. */
export function FamilyMemberCard({ member, onEdit, onRemove }: FamilyMemberCardProps) {
  const router = useRouter();

  let relationshipText = RELATIONSHIP_LABELS[member.relationship];
  if (!relationshipText) {
    relationshipText = 'Người thân';
  }

  const subtitleParts: string[] = [formatDisplayDate(member.dob)];
  if (member.bhytNumber) {
    subtitleParts.push(`BHYT ${member.bhytNumber}`);
  }

  return (
    <article aria-label={`Hồ sơ của ${member.fullName}`} className="flex items-start justify-between gap-3 py-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base leading-snug font-semibold wrap-anywhere text-ink">{member.fullName}</h3>
          <span className="rounded-full bg-tint px-2.5 py-1 text-xs leading-4 font-semibold text-primary">{relationshipText}</span>
        </div>
        <p className={`mt-1 tabular-nums ${BODY_SMALL}`}>{subtitleParts.join(' · ')}</p>
      </div>
      <RowActionMenu ariaLabel={`Thao tác với hồ sơ ${member.fullName}`} actions={[
        { label: 'Tiền sử & dị ứng', onSelect: () => router.push(`/patient/family/${member.id}/health`) },
        { label: 'Chỉnh sửa', onSelect: onEdit },
        { label: 'Gỡ hồ sơ', danger: true, onSelect: onRemove },
      ]} />
    </article>
  );
}
