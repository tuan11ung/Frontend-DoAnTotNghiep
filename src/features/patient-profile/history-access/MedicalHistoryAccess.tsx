'use client';
import { MedicalHistoryAccessLive } from './MedicalHistoryAccessLive';

/** showHeading = false khi trang đã có tiêu đề cùng tên (trang Nhật ký truy cập hồ sơ). */
export function MedicalHistoryAccess({ patientId, showHeading = true }: { patientId: number; showHeading?: boolean }) {
  return <section id="history-access" aria-label="Nhật ký truy cập hồ sơ" className="scroll-mt-24 overflow-clip rounded-xl border border-slate-200 bg-white shadow-sm">
    {showHeading && <h2 className="border-b border-slate-200 px-4 py-3 text-lg font-bold text-ink sm:px-6">Nhật ký truy cập hồ sơ</h2>}
    <MedicalHistoryAccessLive key={patientId} patientId={patientId} />
  </section>;
}
