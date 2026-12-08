import type { PatientProfileChoice } from '@/src/shared/components/PatientProfileDropdown';
import type { BookingTarget } from '../types';

/** Hồ sơ người khám hiển thị trong ô chọn "Người khám". */
export function toPatientChoice(target: BookingTarget): PatientProfileChoice {
  return {
    id: target.id,
    name: target.name,
    relationship: target.type === 'SELF' ? 'Bản thân' : target.relationshipLabel || 'Người nhà',
  };
}
