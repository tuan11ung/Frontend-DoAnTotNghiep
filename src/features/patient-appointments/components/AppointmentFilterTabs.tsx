'use client';

import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { AppointmentFilterTab } from '../models/types/appointment.types';

interface AppointmentFilterTabsProps {
  currentTab: AppointmentFilterTab;
  onTabChange: (tab: AppointmentFilterTab) => void;
  counts: {
    upcoming: number;
    ongoing: number;
    history: number;
    cancelled: number;
  };
}

export function AppointmentFilterTabs({ currentTab, onTabChange, counts }: AppointmentFilterTabsProps) {
  const tabs: { id: AppointmentFilterTab; label: string; count: number }[] = [
    { id: 'UPCOMING', label: 'Lịch sắp tới', count: counts.upcoming },
    { id: 'ONGOING', label: 'Đang khám', count: counts.ongoing },
    { id: 'HISTORY', label: 'Lịch sử khám', count: counts.history },
    { id: 'CANCELLED', label: 'Lịch đã hủy', count: counts.cancelled },
  ];

  return <UnderlineTabs ariaLabel="Lọc lịch khám" items={tabs} current={currentTab} onSelect={onTabChange} />;
}
