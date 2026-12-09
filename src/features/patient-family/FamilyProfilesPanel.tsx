'use client';

import { useEffect, useState } from 'react';
import { Users, UserPlus } from 'lucide-react';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { BODY_SMALL, FIELD_HINT, GROUP_TITLE } from '@/src/shared/styles/public-typography';
import { PanelHeader } from '@/src/shared/components/PanelHeader';
import { primaryClass, secondaryClass } from '@/src/features/patient-profile/components/ProfileFields';
import { patientFamilyApi, type FamilyProfiles } from './api/patient-family-api';
import type { FamilyMember, FamilyMemberFormData, FamilyMemberSummary } from './models/types/family.types';
import { FamilyMemberCard } from './components/FamilyMemberCard';
import { AddFamilyMemberDialog } from './workflow/AddFamilyMemberDialog';
import { EditFamilyMemberDialog } from './workflow/EditFamilyMemberDialog';
import { DeleteFamilyMemberDialog } from './workflow/DeleteFamilyMemberDialog';
export function FamilyProfilesPanel({ token }: { token: string }) {
  const [profiles, setProfiles] = useState<FamilyProfiles | null>(null);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMemberSummary | null>(null);
  const [openingEdit, setOpeningEdit] = useState(false);
  const [deletingMember, setDeletingMember] = useState<FamilyMemberSummary | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'warning' } | null>(null);
  const setToastMessage = (message: string, tone: 'success' | 'warning' = 'success') => setToast({ message, tone });

  useEffect(() => {
    const controller = new AbortController();
    patientFamilyApi.getProfiles(token, controller.signal).then(result => {
      if (!controller.signal.aborted) setProfiles(result);
    }).catch(error => {
      if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : 'Không thể tải hồ sơ gia đình.');
    });
    return () => controller.abort();
  }, [token, revision]);

  const members = profiles?.members ?? [];
  const loading = !profiles && !loadError;

  async function handleAddMember(data: FamilyMemberFormData) {
    const created = await patientFamilyApi.createMember(token, data);
    setProfiles(current => current && {
      ...current,
      members: [...current.members.filter(member => member.relationId !== created.relationId), created],
    });
    setToastMessage(`Đã thêm hồ sơ người thân "${data.fullName}".`);
  }

  async function handleDeleteMember(id: string) {
    const member = profiles?.members.find(item => item.id === id);
    if (!member) throw new Error('Không tìm thấy hồ sơ người thân.');
    await patientFamilyApi.removeMember(token, member.relationId);
    setProfiles(current => current && {
      ...current,
      members: current.members.filter(item => item.relationId !== member.relationId),
    });
    setToastMessage('Đã gỡ hồ sơ người thân khỏi sổ gia đình.');
  }

  async function handleEditMember(id: string) {
    if (openingEdit) return;
    setOpeningEdit(true);
    try {
      const member = await patientFamilyApi.getMember(token, Number(id));
      if (!member) throw new Error('Không tìm thấy hồ sơ người thân.');
      setEditingMember(member);
    } catch (error) { setToastMessage(error instanceof Error ? error.message : 'Không thể tải hồ sơ.', 'warning'); }
    finally { setOpeningEdit(false); }
  }

  async function handleUpdateMember(id: string, updates: Partial<FamilyMember>) {
    const updated = await patientFamilyApi.updateMember(token, Number(id), updates);
    setProfiles(current => current && { ...current, members: current.members.map(item => item.id === id ? updated : item) });
    setToastMessage('Đã cập nhật thông tin hồ sơ người thân.');
  }

  return (
    <section aria-labelledby="family-profiles-heading" className="min-w-0">
      <PanelHeader
        id="family-profiles-heading"
        title="Hồ sơ gia đình"
        description={profiles ? `${members.length} hồ sơ người thân, dùng để đặt lịch khám thay cho người nhà.` : 'Hồ sơ người thân, dùng để đặt lịch khám thay cho người nhà.'}
        action={<button onClick={() => setIsAddOpen(true)} type="button" disabled={Boolean(loading || loadError)} className={primaryClass}><UserPlus aria-hidden="true" className="size-4" />Thêm người thân</button>}
      />

      <div className="p-5 sm:p-6">
        {loading ? (
          <div role="status" className={`py-20 text-center ${BODY_SMALL}`}>Đang tải sổ gia đình…</div>
        ) : loadError ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p role="alert" className="text-sm font-medium text-rose-700">{loadError}</p>
            <button type="button" className={`mt-4 ${secondaryClass}`} onClick={() => {
              setLoadError('');
              setRevision(current => current + 1);
            }}>Thử lại</button>
          </div>
        ) : members.length === 0 ? (
          <div className="px-4 py-8 text-center sm:py-10">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-tint text-primary">
              <Users aria-hidden="true" className="size-8" />
            </div>
            <h3 className={GROUP_TITLE}>Chưa có hồ sơ người thân nào</h3>
            <p className={`mx-auto mt-1 max-w-md ${BODY_SMALL}`}>
              Bạn chưa thêm người thân vào sổ sức khỏe gia đình. Hãy thêm hồ sơ để quản lý thông tin y tế thuận tiện.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {members.map((member) => (
              <li key={member.id}>
                <FamilyMemberCard
                  member={member}
                  onEdit={() => void handleEditMember(member.id)}
                  onDelete={() => setDeletingMember(member)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className={`flex gap-2 border-t border-slate-200 px-5 py-4 sm:px-6 lg:hidden ${FIELD_HINT}`}>Thông tin trong tab Cá nhân và Sức khỏe dành riêng cho chủ tài khoản. Hồ sơ người thân được quản lý tại đây.</p>
      <ToastMessage message={toast?.message} tone={toast?.tone} onDismiss={() => setToast(null)} />
      {/* Modals Workflow */}
      {openingEdit && <p role="status" className="fixed bottom-6 left-6 rounded-lg border border-slate-200 bg-white p-4 text-sm font-medium text-ink-muted shadow">Đang tải hồ sơ người thân…</p>}
      {isAddOpen && <AddFamilyMemberDialog
        isOpen
        showNote={!token}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddMember}
      />}

      <EditFamilyMemberDialog
        isOpen={Boolean(editingMember)}
        member={editingMember}
        basicOnly={Boolean(token)}
        onClose={() => setEditingMember(null)}
        onSave={handleUpdateMember}
      />

      {deletingMember && <DeleteFamilyMemberDialog
        isOpen
        member={deletingMember}
        onClose={() => setDeletingMember(null)}
        onConfirm={handleDeleteMember}
      />}
    </section>
  );
}
