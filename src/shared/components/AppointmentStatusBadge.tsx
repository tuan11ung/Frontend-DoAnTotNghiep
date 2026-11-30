import { appointmentStatusConfig, type AppointmentApiStatus } from '@/src/shared/types/appointment';

export function AppointmentStatusBadge({ status, displayStatus }: {
  status: string;
  displayStatus?: AppointmentApiStatus | null;
}) {
  const config = appointmentStatusConfig(status, displayStatus);

  return (
    <span className={`inline-flex h-[26px] shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold leading-4 ${config.bgClass} ${config.colorClass}`}>
      {config.label}
    </span>
  );
}
