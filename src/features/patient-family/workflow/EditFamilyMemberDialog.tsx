import { FamilyMemberFormDialog } from './FamilyMemberFormDialog';
import type { FamilyMember, FamilyMemberSummary } from '../models/types/family.types';

export function EditFamilyMemberDialog({ isOpen, member, onClose, onSave, basicOnly = false }: {
  isOpen: boolean;
  member: FamilyMemberSummary | null;
  basicOnly?: boolean;
  onClose: () => void;
  onSave: (id: string, updates: Partial<FamilyMember>) => void | Promise<void>;
}) {
  if (!isOpen || !member) return null;
  return <FamilyMemberFormDialog key={member.id} member={member} basicOnly={basicOnly} showNote={!basicOnly}
    onClose={onClose} onSubmit={updates => onSave(member.id, updates)} />;
}
