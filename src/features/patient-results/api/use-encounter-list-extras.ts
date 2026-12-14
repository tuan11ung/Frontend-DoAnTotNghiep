'use client';

import { useEffect, useState } from 'react';
import type { EncounterDiagnosis } from '@/src/features/doctor-consultation/api/consultation-api';
import { publicRequest, type PublicDoctor } from '@/src/features/public-data/public-api';
import type { ResultEncounter } from '../models/types/patient-results.types';
import { loadEncounterDiagnoses } from './patient-results-api';

/** Khóa là id lần khám. Chưa có khóa nghĩa là đang tải. */
export interface EncounterListExtras {
  diagnoses: Record<string, EncounterDiagnosis[]>;
  specialties: Record<string, string>;
}

const BATCH_SIZE = 5;
export const UNKNOWN_SPECIALTY = 'Chưa cập nhật';

/**
 * Danh sách lần khám của bệnh nhân không kèm chẩn đoán và chuyên khoa, nên tải bổ sung ở nền:
 * danh sách hiện ngay, từng đợt 5 lần khám được điền dần (mới nhất trước).
 */
export function useEncounterListExtras(patientId: number, encounters: ResultEncounter[]): EncounterListExtras {
  const [extras, setExtras] = useState<EncounterListExtras>({ diagnoses: {}, specialties: {} });

  useEffect(() => {
    const controller = new AbortController();
    // Một bác sĩ khám nhiều lần thì chỉ hỏi chuyên khoa một lần (giống Map cache trong Java).
    const specialtyByDoctor = new Map<number, Promise<string>>();

    function specialtyOf(doctorId: number): Promise<string> {
      let cached = specialtyByDoctor.get(doctorId);
      if (!cached) {
        cached = publicRequest<PublicDoctor>('directory/doctors/detail', { doctorId }, controller.signal)
          .then(doctor => doctor.specialtyName || UNKNOWN_SPECIALTY)
          .catch(() => UNKNOWN_SPECIALTY);
        specialtyByDoctor.set(doctorId, cached);
      }
      return cached;
    }

    async function diagnosesOf(encounter: ResultEncounter): Promise<EncounterDiagnosis[]> {
      // Backend đã trả sẵn chẩn đoán thì dùng luôn, khỏi gọi chi tiết.
      if (encounter.diagnoses && encounter.diagnoses.length > 0) return encounter.diagnoses;
      try {
        return await loadEncounterDiagnoses(patientId, Number(encounter.id), controller.signal);
      } catch {
        return [];
      }
    }

    async function load() {
      for (let start = 0; start < encounters.length; start += BATCH_SIZE) {
        const batch = encounters.slice(start, start + BATCH_SIZE);
        const rows = await Promise.all(batch.map(async encounter => {
          let specialty = Promise.resolve(UNKNOWN_SPECIALTY);
          if (encounter.doctorId) specialty = specialtyOf(encounter.doctorId);
          return { id: encounter.id, diagnoses: await diagnosesOf(encounter), specialty: await specialty };
        }));
        if (controller.signal.aborted) return;
        setExtras(previous => {
          const next = { diagnoses: { ...previous.diagnoses }, specialties: { ...previous.specialties } };
          for (const row of rows) {
            next.diagnoses[row.id] = row.diagnoses;
            next.specialties[row.id] = row.specialty;
          }
          return next;
        });
      }
    }

    void load();
    return () => controller.abort();
  }, [patientId, encounters]);

  return extras;
}
