import type { ClinicalAllergy } from './api/consultation-api';
import type { MedicineSearchItem, MedicineSearchCursorResponse } from './components/MedicineSearchResults';
import { clinicalRequest } from '@/src/shared/lib/clinical-api';

const normalize = (name: string) => name.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('vi-VN');

export function checkMedicineAllergy(medicine: MedicineSearchItem | null | undefined, allergies: ClinicalAllergy[]): string[] {
  if (!medicine || typeof medicine.medicineName !== 'string' || !medicine.medicineName.trim()) return ['Chưa kiểm tra được dị ứng. Tải lại thành phần hoặc bỏ thuốc trước khi hoàn tất.'];
  const ingredients = Array.isArray(medicine.ingredients) ? medicine.ingredients.filter(i =>
    i && Number.isSafeInteger(i.ingredientId) && i.ingredientId > 0 && typeof i.ingredientName === 'string' && i.ingredientName.trim()) : [];
  const reasons = allergies.filter(a => a.type === 'DRUG').flatMap(allergy => {
    if (allergy.ingredientId != null) {
      const ingredient = ingredients.find(i => i.ingredientId === allergy.ingredientId);
      return ingredient ? [`Không thể kê: chứa hoạt chất ${ingredient.ingredientName} đã khai báo dị ứng.`] : [];
    }
    const name = normalize(allergy.name);
    if (!name) return [];
    if (name === normalize(medicine.medicineName)) return [`Không thể kê: dị ứng thuốc ${allergy.name}.`];
    const ingredient = ingredients.find(i => name === normalize(i.ingredientName));
    return ingredient ? [`Không thể kê: chứa hoạt chất ${ingredient.ingredientName} đã khai báo dị ứng.`] : [];
  });
  if (!ingredients.length || ingredients.length !== medicine.ingredients?.length) {
    reasons.push('Chưa kiểm tra được đầy đủ hoạt chất. Tải lại thành phần hoặc bỏ thuốc trước khi hoàn tất.');
  }
  return [...new Set(reasons)];
}

export interface PrescriptionMedicineLookup { hospitalMedicineId: number; medicineName: string }

// Resolve by the hospital's ID, never by a similar name. Empty-keyword fallback
// also handles legacy drafts whose display name includes a strength.
export async function resolvePrescriptionMedicine(item: PrescriptionMedicineLookup, signal?: AbortSignal): Promise<MedicineSearchItem> {
  for (const keyword of [...new Set([item.medicineName, ''])]) {
    let afterId: number | null = null;
    for (let page = 0; page < 100; page++) {
      const data: MedicineSearchCursorResponse = await clinicalRequest('hospital-medicines/search-cursor', { keyword, afterId, size: 20 }, signal);
      if (!Array.isArray(data.content) || typeof data.hasMore !== 'boolean') throw new Error('Danh mục thuốc không hợp lệ.');
      const medicine = data.content.find(m => m.id === item.hospitalMedicineId);
      if (medicine) return medicine;
      if (!data.hasMore) break;
      if (!Number.isSafeInteger(data.nextCursor) || (data.nextCursor ?? 0) <= (afterId ?? 0)) throw new Error('Không thể tải tiếp danh mục thuốc.');
      afterId = data.nextCursor!;
    }
  }
  throw new Error(`Chưa kiểm tra được thành phần của ${item.medicineName}. Hãy tải lại hoặc bỏ thuốc.`);
}
