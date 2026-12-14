'use client';

import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { AppointmentFilterTab } from '../models/types/appointment.types';

interface AppointmentFilterTabsProps {
  currentTab: AppointmentFilterTab;
  onTabChange: (tab: AppointmentFilterTab) => void;
  counts: {
    all: number;
    upcoming: number;
    ongoing: number;
    history: number;
    absent: number;
    cancelled: number;
  };
}

export function AppointmentFilterTabs({ currentTab, onTabChange, counts }: AppointmentFilterTabsProps) {
  const tabs: { id: AppointmentFilterTab; label: string; count: number }[] = [
    { id: 'ALL', label: 'Tất cả', count: counts.all },
    { id: 'UPCOMING', label: 'Sắp tới', count: counts.upcoming },
    { id: 'ONGOING', label: 'Đang khám', count: counts.ongoing },
    { id: 'HISTORY', label: 'Đã khám', count: counts.history },
    { id: 'ABSENT', label: 'Vắng mặt', count: counts.absent },
    { id: 'CANCELLED', label: 'Đã hủy', count: counts.cancelled },
  ];

  return <UnderlineTabs ariaLabel="Lọc lịch khám" items={tabs} current={currentTab} onSelect={onTabChange} compact />;
}
