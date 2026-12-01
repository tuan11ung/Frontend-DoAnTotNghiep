import { appointmentStatusConfig, type AppointmentApiStatus } from '@/src/shared/types/appointment';
import { StatusBadge } from './StatusBadge';

export function AppointmentStatusBadge({ status, displayStatus, soft = false }: {
  status: string;
  displayStatus?: AppointmentApiStatus | null;
  soft?: boolean;
}) {
  const config = appointmentStatusConfig(status, displayStatus);

  if (soft) {
    const background = config.bgClass.split(' ').filter(value => !value.startsWith('border-')).join(' ');
    return <StatusBadge className={`${background} ${config.colorClass}`}>{config.label}</StatusBadge>;
  }

  return (
    <span className={`inline-flex h-[26px] shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold leading-4 ${config.bgClass} ${config.colorClass}`}>
      {config.label}
    </span>
  );
}
