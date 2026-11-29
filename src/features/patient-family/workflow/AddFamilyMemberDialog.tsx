import { FamilyMemberFormDialog } from './FamilyMemberFormDialog';
import type { FamilyMemberFormData } from '../models/types/family.types';

export function AddFamilyMemberDialog({ isOpen, onClose, onAdd, showNote }: {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: FamilyMemberFormData) => Promise<void>;
  showNote: boolean;
}) {
  return isOpen ? <FamilyMemberFormDialog onClose={onClose} onSubmit={onAdd} showNote={showNote} /> : null;
}
