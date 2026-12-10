'use client';

import { useState } from 'react';
import { PATIENT_MODAL_BODY, PATIENT_MODAL_FOOTER, PatientModal } from '@/src/shared/components/PatientModal';
import { BODY_SMALL, BUTTON_DANGER } from '@/src/shared/styles/public-typography';
import { Feedback, secondaryClass } from '@/src/features/patient-profile/components/ProfileFields';
import { RELATIONSHIP_LABELS, type FamilyMemberSummary } from '../models/types/family.types';

interface DeleteFamilyMemberDialogProps {
  isOpen: boolean;
  member: FamilyMemberSummary | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteFamilyMemberDialog({ isOpen, member, onClose, onConfirm }: DeleteFamilyMemberDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!isOpen || !member) return null;

  async function confirm(id: string) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onConfirm(id);
      onClose();
    } catch (cause) {
      if (cause instanceof Error) {
        setError(cause.message);
      } else {
        setError('Không thể gỡ hồ sơ người thân.');
      }
      setBusy(false);
    }
  }

  function close() {
    if (!busy) onClose();
  }

  return (
    <PatientModal title="Gỡ hồ sơ người thân" size="confirm" onClose={close}>
      <div className={`${PATIENT_MODAL_BODY} space-y-3`}>
        <p className="text-base font-medium text-ink-muted">
          Gỡ hồ sơ của{' '}
          <strong className="font-semibold text-ink">{member.fullName} ({RELATIONSHIP_LABELS[member.relationship]})</strong>{' '}
          khỏi sổ gia đình?
        </p>
        <Feedback error={error} />
        <p className={BODY_SMALL}>Lịch sử các đợt khám đã hoàn tất của người này vẫn được lưu theo quy định bảo mật hồ sơ y tế.</p>
      </div>
      <footer className={PATIENT_MODAL_FOOTER}>
        <button autoFocus onClick={close} disabled={busy} type="button" className={secondaryClass}>Hủy</button>
        <button onClick={() => void confirm(member.id)} disabled={busy} type="button" className={BUTTON_DANGER}>{busy ? 'Đang gỡ…' : 'Gỡ hồ sơ'}</button>
      </footer>
    </PatientModal>
  );
}
