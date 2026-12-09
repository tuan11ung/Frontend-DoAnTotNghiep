'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Modal } from '@/src/shared/components/Modal';
import { BUTTON_DANGER, DETAIL_TITLE, FIELD_HINT } from '@/src/shared/styles/public-typography';
import { secondaryClass } from '@/src/features/patient-profile/components/ProfileFields';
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
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Không thể gỡ hồ sơ người thân.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open size="md" aria-label="Xác nhận gỡ hồ sơ" aria-describedby="delete-family-desc" onClose={onClose} dismissible={!busy}>
      <header className="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className={DETAIL_TITLE}>Gỡ hồ sơ người thân</h2>
      </header>
      <div className="space-y-3 p-5 sm:px-6">
        <p id="delete-family-desc" className="text-base font-medium text-ink-muted">
          Gỡ hồ sơ của{' '}
          <strong className="font-semibold text-ink">{member.fullName} ({RELATIONSHIP_LABELS[member.relationship]})</strong>{' '}
          khỏi sổ gia đình?
        </p>
        {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>}
        <p className={FIELD_HINT}>Lịch sử các đợt khám đã hoàn tất của người này vẫn được lưu theo quy định bảo mật hồ sơ y tế.</p>
      </div>
      <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 sm:px-6">
        <button autoFocus onClick={onClose} disabled={busy} type="button" className={secondaryClass}>Hủy</button>
        <button onClick={() => void confirm(member.id)} disabled={busy} type="button" className={BUTTON_DANGER}>
          <Trash2 aria-hidden="true" className="size-4" />
          {busy ? 'Đang gỡ…' : 'Gỡ hồ sơ'}
        </button>
      </footer>
    </Modal>
  );
}
