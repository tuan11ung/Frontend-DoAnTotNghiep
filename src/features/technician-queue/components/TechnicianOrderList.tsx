import { Eye, Megaphone, SearchX, Stethoscope, UserCheck, Users } from 'lucide-react';
import { AdminTable, AdminTableColumns } from '@/src/shared/components/admin-table/AdminTable';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { StatusBadge, type StatusBadgeTone } from '@/src/shared/components/StatusBadge';
import type { OrderedServiceStatus, TechnicianOrderGroup, TechnicianQueueStatus } from '../technician-api.types';

export const TECHNICIAN_STATUS_LABELS: Record<OrderedServiceStatus, string> = {
  ORDERED: 'Chưa thực hiện', IN_PROGRESS: 'Đang thực hiện', WAITING_RESULT: 'Chờ kết quả', COMPLETED: 'Đã có kết quả', CANCELLED: 'Đã hủy',
};
const statusTones: Record<OrderedServiceStatus, StatusBadgeTone> = {
  ORDERED: 'info', IN_PROGRESS: 'checkedIn', WAITING_RESULT: 'warning', COMPLETED: 'success', CANCELLED: 'neutral',
};
export function TechnicianStatusBadge({ status }: { status: OrderedServiceStatus }) {
  return <StatusBadge tone={statusTones[status]} wrap>{TECHNICIAN_STATUS_LABELS[status]}</StatusBadge>;
}
export const TECHNICIAN_QUEUE_LABELS = { WAITING: 'Đang chờ', CALLED: 'Đang gọi', ABSENT: 'Vắng mặt', IN_PROGRESS: 'Đang thực hiện', WAITING_RESULT: 'Chờ kết quả', COMPLETED: 'Hoàn thành', CANCELLED: 'Đã hủy' };
const queueTones: Record<TechnicianQueueStatus, StatusBadgeTone> = {
  WAITING: 'info', CALLED: 'activeCare', ABSENT: 'neutral', IN_PROGRESS: 'checkedIn', WAITING_RESULT: 'warning', COMPLETED: 'success', CANCELLED: 'neutral',
};
const headings = ['STT', 'Bệnh nhân', 'Mã bệnh nhân', 'Trạng thái', 'Thao tác'];

export function TechnicianOrderList({ groups, filtered, pending, nextIds, callBlockedReason, onCall, onReturn, onOpen, onReset }: {
  groups: TechnicianOrderGroup[]; filtered: boolean; pending: boolean; nextIds: string[]; callBlockedReason: string;
  onCall: (group: TechnicianOrderGroup) => void;
  onReturn: (group: TechnicianOrderGroup) => void;
  onOpen: (group: TechnicianOrderGroup) => void; onReset: () => void;
}) {
  function renderAction(group: TechnicianOrderGroup, next: boolean) {
    if (group.queueStatus === 'WAITING') {
      if (next) {
        return <AdminTableAction label={`Gọi bệnh nhân ${group.patientFullName}`} tooltip="Gọi vào phòng" tone="primary" icon={<Megaphone />}
          disabled={pending} onClick={() => onCall(group)} />;
      }
      let tooltip = 'Chưa đến lượt gọi';
      if (callBlockedReason) {
        tooltip = callBlockedReason;
      }
      return <AdminTableAction label={`Chưa thể gọi ${group.patientFullName}`} tooltip={tooltip} icon={<Megaphone />} disabled />;
    }
    if (group.queueStatus === 'ABSENT') {
      return <AdminTableAction label={`Xác nhận ${group.patientFullName} quay lại`} tooltip="Xác nhận quay lại" tone="primary" icon={<UserCheck />}
        disabled={pending} onClick={() => onReturn(group)} />;
    }
    let label = 'Xem kết quả';
    let icon = <Eye />;
    if (group.queueStatus === 'CALLED') {
      label = 'Mở lượt đang gọi';
      icon = <Megaphone />;
    } else if (group.queueStatus === 'IN_PROGRESS') {
      label = 'Tiếp tục thực hiện';
      icon = <Stethoscope />;
    }
    return <AdminTableAction label={`${label}: ${group.patientFullName}`} tooltip={label} tone="primary" icon={icon}
      disabled={pending} onClick={() => onOpen(group)} />;
  }

  if (!groups.length) {
    const Icon = filtered ? SearchX : Users;
    return <div className="flex min-h-64 flex-col items-center justify-center gap-2 px-5 py-8 text-center sm:px-6">
      <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-600"><Icon aria-hidden="true" className="size-6" /></span>
      <h3 className="text-[15px] leading-snug font-semibold text-slate-800">{filtered ? 'Không tìm thấy bệnh nhân phù hợp' : 'Chưa có bệnh nhân trong danh sách này'}</h3>
      {filtered && <button type="button" onClick={onReset} className="min-h-10 rounded-lg px-3 text-sm font-bold text-primary hover:bg-tint">Xóa bộ lọc</button>}
    </div>;
  }
  return <div className="px-5 pb-5 sm:px-6">
    <div className="overflow-hidden border border-slate-200">
      <AdminTable stickyActions label="Danh sách bệnh nhân tại phòng CLS" maxHeight="min(55dvh, 36rem)" className="min-h-64">
        <table className="w-full min-w-[800px] table-fixed text-left text-sm font-medium text-slate-800">
          <caption className="sr-only">Bệnh nhân theo trạng thái đã chọn</caption>
          <AdminTableColumns fixedLastColumn widths={[110, 320, 200, 180, 100]} />
          <thead className="text-xs text-slate-600">
            <tr>
              {headings.map(label => <th key={label} scope="col" className={`whitespace-nowrap py-3 font-semibold ${label === 'Thao tác' ? 'px-2 text-center' : 'px-4'}`}>{label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {groups.map(group => {
              const key = `${group.encounterId}:${group.roomId}`;
              const next = group.queueStatus === 'WAITING' && nextIds.includes(key);
              let position = '-';
              if (group.queuePosition) {
                position = String(group.queuePosition).padStart(3, '0');
              }
              return <tr key={key} className={`transition-colors hover:bg-slate-50 focus-within:bg-tint ${next ? 'bg-tint/50' : ''}`}>
                <td className="px-4 py-4 align-middle">
                  <strong className={`text-base font-extrabold tabular-nums ${next ? 'text-primary' : 'text-slate-900'}`}>{position}</strong>
                  {next && <span className="block text-xs font-semibold text-primary">Tiếp theo</span>}
                </td>
                <td className="px-4 py-4 align-middle font-bold text-ink wrap-anywhere">{group.patientFullName}</td>
                <td className="px-4 py-4 align-middle tabular-nums wrap-anywhere">{group.patientCode}</td>
                <td className="px-4 py-4 align-middle"><StatusBadge tone={queueTones[group.queueStatus]}>{TECHNICIAN_QUEUE_LABELS[group.queueStatus]}</StatusBadge></td>
                <td className="px-3 py-4 text-center align-middle">{renderAction(group, next)}</td>
              </tr>;
            })}
          </tbody>
        </table>
      </AdminTable>
    </div>
  </div>;
}
