'use client';

import { Users } from 'lucide-react';
import { PatientProfileDropdown, type PatientProfileChoice } from '@/src/shared/components/PatientProfileDropdown';
import type { BookingTarget } from '../types';
import { BookingSectionHeading } from './BookingSectionHeading';

export function BookingTargetSelector({ options, currentTarget, onSelectTarget }: {
  options: BookingTarget[];
  currentTarget?: BookingTarget;
  onSelectTarget: (target: BookingTarget) => void;
}) {
  const choice = (target: BookingTarget): PatientProfileChoice => ({
    id: target.id, name: target.name,
    relationship: target.type === 'SELF' ? 'Bản thân' : target.relationshipLabel || 'Người nhà',
  });
  return <div className="space-y-4">
    <BookingSectionHeading icon={<Users />}>Đối tượng khám bệnh</BookingSectionHeading>
    <div className="w-full sm:max-w-md">
      <PatientProfileDropdown label="Đối tượng khám bệnh" options={options.map(choice)}
        currentTarget={currentTarget ? choice(currentTarget) : undefined}
        onSelectTarget={value => { const target = options.find(option => option.id === value.id); if (target) onSelectTarget(target); }} />
    </div>
  </div>;
}
