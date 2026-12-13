'use client';
import { MedicalHistoryAccessLive } from './MedicalHistoryAccessLive';

/** showHeading = false khi trang đã có tiêu đề cùng tên (trang Quyền truy cập bệnh sử). */
export function MedicalHistoryAccess({ patientId, showHeading = true }: { patientId: number; showHeading?: boolean }) {
  return <section id="history-access" aria-label="Quyền truy cập bệnh sử" className="scroll-mt-24 rounded-lg border border-slate-300 bg-white p-4 shadow-sm sm:p-6">
    {showHeading && <h2 className="mb-3 text-lg font-bold text-ink">Quyền truy cập bệnh sử</h2>}
    <MedicalHistoryAccessLive key={patientId} patientId={patientId} />
  </section>;
}
