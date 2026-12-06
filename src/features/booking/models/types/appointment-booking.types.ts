import type { CareCost } from '@/src/shared/components/CareCostBreakdown';

export interface BookingHospital {
  id: number;
  code: string;
  name: string;
  address?: string;
  hotline?: string;
  bookingWeeksAhead: number;
  policyText?: string;
}

export interface BookingPatientProfile {
  id: number;
  patientCode: string;
  fullName: string;
  dob?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  insuranceNo?: string | null;
  maskedNationalId?: string | null;
  maskedPhone?: string | null;
  relationship: string;
  status: string;
}

// Tương đương AppointmentHospitalResponse của BE.
export interface BookingHospitalOption {
  hospitalId: number;
  name: string;
  address?: string | null;
  bookingWeeksAhead: number;
}

export interface BookingSpecialty {
  specialtyId: number;
  specialtyName: string;
}

export interface BookingWindow {
  appointmentDate: string;
  session: 'MORNING' | 'AFTERNOON';
  startTime: string;
  endTime: string;
}

export interface BookingSlot extends CareCost {
  window: BookingWindow;
  remainingCapacity?: number;
}

export interface BookedAppointment extends CareCost {
  appointmentId: number;
  appointmentCode: string;
  price?: number | null;
  queueNumber?: number | null;
  patientId: number;
  patientName: string;
  patientGender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  patientMaskedNationalId?: string | null;
  patientMaskedPhone?: string | null;
  hospitalId: number;
  hospitalName: string;
  roomId?: number;
  roomName?: string;
  roomLocation?: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  appointReason: string;
  status: string;
  qrToken?: string;
}
