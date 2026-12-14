import { Eye, FileText, FlaskConical, History } from 'lucide-react';
import type { View } from './load-history-access';

/** Loại nội dung đã được đọc: icon và câu mô tả đi sau tên bác sĩ. */
function accessKind(log: View) {
  if (log.resource === 'HISTORY_VIEW') return { action: 'đã xem bệnh sử', Icon: History };
  if (log.eventType === 'CLS_RESULT_VIEWED') return { action: 'đã xem kết quả cận lâm sàng', Icon: FlaskConical };
  if (log.eventType === 'ENCOUNTER_VIEWED') return { action: 'đã xem bệnh án', Icon: FileText };
  return { action: 'đã đọc hồ sơ', Icon: Eye };
}

/** Một lần đọc hồ sơ: giờ ở cột trái, sau đó là ai đã xem gì và ở đâu. Ngày đã ghi ở đầu nhóm. */
export function HistoryAccessLogItem({ log, time }: { log: View; time: string }) {
  const { action, Icon } = accessKind(log);
  let doctor = 'Bác sĩ chưa cập nhật tên';
  if (log.doctorName && log.doctorName.trim()) doctor = log.doctorName.trim();
  let hospital = 'Chưa cập nhật cơ sở';
  if (log.hospitalName && log.hospitalName.trim()) hospital = log.hospitalName.trim();
  let encounterCode = '-';
  if (log.encounterCode && log.encounterCode.trim()) encounterCode = log.encounterCode.trim();

  return <li className="flex items-start gap-3 px-4 py-3 wrap-anywhere sm:gap-4 sm:px-6">
    <time dateTime={log.viewedAt} className="w-[4.5rem] shrink-0 pt-2 text-sm font-semibold leading-6 text-ink-muted tabular-nums">{time}</time>
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-tint text-primary"><Icon className="size-5" /></span>
    <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-base leading-6 text-ink"><strong className="font-bold">{doctor}</strong> {action}</p>
        <p className="text-sm leading-6 text-ink-muted">{hospital}</p>
      </div>
      <p className="shrink-0 text-sm leading-6 text-ink-muted">Lượt khám <span className="font-semibold text-ink">{encounterCode}</span></p>
    </div>
  </li>;
}
