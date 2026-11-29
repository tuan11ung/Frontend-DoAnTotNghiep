import { SearchX, Users } from 'lucide-react';
import { ScrollableTable } from '@/src/shared/components/ScrollableTable';
import type { OrderedServiceStatus, TechnicianOrderGroup } from '../technician-api.types';

export const TECHNICIAN_STATUS_LABELS: Record<OrderedServiceStatus, string> = {
  ORDERED: 'Chưa thực hiện', IN_PROGRESS: 'Đang thực hiện', WAITING_RESULT: 'Chờ kết quả', COMPLETED: 'Đã có kết quả', CANCELLED: 'Đã hủy',
};
const statusClasses: Record<OrderedServiceStatus, string> = {
  ORDERED: 'bg-blue-50 text-blue-700', IN_PROGRESS: 'bg-violet-50 text-violet-700', WAITING_RESULT: 'bg-amber-50 text-amber-800', COMPLETED: 'bg-emerald-50 text-emerald-700', CANCELLED: 'bg-slate-100 text-slate-500',
};
export function TechnicianStatusBadge({ status }: { status: OrderedServiceStatus }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusClasses[status]}`}>{TECHNICIAN_STATUS_LABELS[status]}</span>;
}
export const TECHNICIAN_QUEUE_LABELS = { WAITING: 'Đang chờ', CALLED: 'Đang gọi', ABSENT: 'Vắng mặt', IN_PROGRESS: 'Đang thực hiện', WAITING_RESULT: 'Chờ kết quả', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã hủy' };
export function TechnicianOrderList({ groups, filtered, pending, nextIds, onReturn, onOpen, onReset }: {
  groups: TechnicianOrderGroup[]; filtered: boolean; pending: boolean; nextIds: string[];
  onReturn: (group: TechnicianOrderGroup) => void;
  onOpen: (group: TechnicianOrderGroup) => void; onReset: () => void;
}) {
  if (!groups.length) {
    const Icon = filtered ? SearchX : Users;
    return <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
      <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-600"><Icon aria-hidden="true" className="size-6" /></span>
      <h3 className="text-[15px] font-semibold text-slate-800">{filtered ? 'Không tìm thấy bệnh nhân phù hợp' : 'Chưa có bệnh nhân trong danh sách này'}</h3>
      {filtered && <button type="button" onClick={onReset} className="min-h-10 rounded-lg px-3 text-sm font-bold text-blue-700 hover:bg-blue-50">Xóa bộ lọc</button>}
    </div>;
  }
  const actionClass = 'min-h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-blue-700 enabled:hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50';
  return <ScrollableTable label="Danh sách bệnh nhân tại phòng CLS" maxHeight="48rem">
    <table className="w-full table-fixed text-left text-sm">
      <thead className="bg-slate-50 text-slate-600"><tr>
        <th scope="col" className="w-[40%] px-4 py-2.5 font-semibold">Bệnh nhân</th>
        <th scope="col" className="w-[25%] px-3 py-2.5 font-semibold">Trạng thái</th>
        <th scope="col" className="px-3 py-2.5 text-right font-semibold">Thao tác</th>
      </tr></thead>
      <tbody className="divide-y divide-slate-100">{groups.map(group => {
        const key = `${group.encounterId}:${group.roomId}`;
        const next = group.queueStatus === 'WAITING' && nextIds.includes(key);
        const openLabel = group.queueStatus === 'CALLED' ? 'Mở lượt đang gọi' : group.queueStatus === 'IN_PROGRESS' ? 'Tiếp tục thực hiện' : 'Xem kết quả';
        return <tr className={`transition-colors hover:bg-slate-50 ${next ? 'bg-blue-50/60' : ''}`} key={key}>
          <td className="px-4 py-3 wrap-anywhere"><p className="font-bold text-slate-900">{group.patientFullName}</p><p className="text-xs text-slate-500">{group.patientCode}</p></td>
          <td className="px-3 py-3"><span className="text-xs font-semibold text-slate-700">{TECHNICIAN_QUEUE_LABELS[group.queueStatus]}</span>
            {next && <span className="block text-xs font-semibold text-blue-700">Tiếp theo</span>}
          </td>
          <td className="px-3 py-3 text-right">
            {group.queueStatus === 'ABSENT' && <button type="button" disabled={pending} className={actionClass} aria-label={`Xác nhận ${group.patientFullName} quay lại`} onClick={() => onReturn(group)}>Xác nhận quay lại</button>}
            {group.queueStatus !== 'WAITING' && group.queueStatus !== 'ABSENT' && <button type="button" disabled={pending} className={actionClass} onClick={() => onOpen(group)}>{openLabel}</button>}
          </td>
        </tr>;
      })}</tbody>
    </table>
  </ScrollableTable>;
}
