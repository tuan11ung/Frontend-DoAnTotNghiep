'use client';

import { useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md p-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-rose-600 font-bold text-base">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>Xác nhận gỡ hồ sơ</span>
          </div>
          <button
            onClick={onClose}
            disabled={busy}
            type="button"
            className="p-1.5 text-ink-muted hover:text-ink rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 text-sm font-medium text-ink-muted space-y-2">
          <p>
            Bạn có chắc chắn muốn gỡ hồ sơ của người thân{' '}
            <strong className="text-ink font-bold">
              {member.fullName} ({RELATIONSHIP_LABELS[member.relationship]})
            </strong>{' '}
            khỏi sổ gia đình?
          </p>
          {error && <p role="alert" className="text-rose-700">{error}</p>}
          <p className="text-xs font-medium text-ink-muted">
            Lịch sử các đợt khám đã hoàn tất trước đây của thành viên này vẫn được lưu trữ theo quy định bảo mật hồ sơ y tế.
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={busy}
            type="button"
            className="px-4 py-2 text-sm font-bold text-navy border border-navy bg-white hover:bg-tint rounded-xl transition-colors cursor-pointer"
          >
            Hủy
          </button>
          <button
            onClick={() => void confirm(member.id)}
            disabled={busy}
            type="button"
            className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{busy ? 'Đang gỡ…' : 'Gỡ thành viên'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
