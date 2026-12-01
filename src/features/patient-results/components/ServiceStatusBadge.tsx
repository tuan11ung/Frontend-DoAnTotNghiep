import { CheckCircle2, Circle, Clock3 } from 'lucide-react';
import { StatusBadge, type StatusBadgeTone } from '@/src/shared/components/StatusBadge';
import type { ClinicalServiceStatus } from '../models/types/patient-results.types';

export const SERVICE_STATUS_LABELS: Record<ClinicalServiceStatus, string> = {
  NOT_STARTED: 'Chưa khám',
  AWAITING_RESULT: 'Đang chờ kết quả',
  RESULT_READY: 'Đã có kết quả',
};

export function ServiceStatusBadge({ status }: { status: ClinicalServiceStatus }) {
  const variants: Record<ClinicalServiceStatus, { Icon: typeof Circle; tone: StatusBadgeTone }> = {
    NOT_STARTED: { Icon: Circle, tone: 'info' },
    AWAITING_RESULT: { Icon: Clock3, tone: 'warning' },
    RESULT_READY: { Icon: CheckCircle2, tone: 'success' },
  };
  const config = variants[status];

  return (
    <StatusBadge tone={config.tone} wrap>
      <config.Icon aria-hidden="true" className="size-3.5" />{SERVICE_STATUS_LABELS[status]}
    </StatusBadge>
  );
}
