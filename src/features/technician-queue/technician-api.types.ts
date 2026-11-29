export const ORDER_STATUSES = ['ORDERED', 'IN_PROGRESS', 'WAITING_RESULT', 'COMPLETED', 'CANCELLED'] as const;
export type OrderedServiceStatus = typeof ORDER_STATUSES[number];

export interface OrderedService {
  id: number;
  encounterId: number;
  patientId: number;
  patientCode: string;
  patientFullName: string;
  patientDob?: string | null;
  serviceId: number;
  serviceCode: string;
  serviceName: string;
  status: OrderedServiceStatus;
  statusLabel: string;
  clinicalNote?: string | null;
  orderedDate: string;
  completedDate?: string | null;
  detailedPrice: number;
  originalPrice?: number; insuranceDiscountAmount?: number; insuranceDiscountPercent?: number;
  roomId?: number | null;
  roomName?: string | null;
  roomLocation?: string | null;
  performedDate?: string | null;
  invoiceId?: number | null;
  invoiceCode?: string | null;
  paymentStatus?: import('@/src/shared/components/CarePaymentBadge').CarePaymentStatus;
}

export interface TechnicianPage<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface TechnicianMedicalService {
  id: number;
  code: string;
  name: string;
}

export interface TechnicianLabParameter {
  id: number;
  serviceId: number;
  code: string;
  name: string;
  unit?: string | null;
  referenceLow?: number | null;
  referenceHigh?: number | null;
  displayOrder?: number | null;
}

export interface TechnicianLabValue {
  id: number;
  labParameterId: number;
  parameterCode: string;
  parameterName: string;
  unit?: string | null;
  referenceLow?: number | null;
  referenceHigh?: number | null;
  value?: number | null;
  valueText?: string | null;
  isAbnormal?: boolean | null;
}

export interface TechnicianResultMedia {
  id: number;
  name: string;
  type: 'JPEG' | 'PNG' | 'MP4' | 'PDF';
  sizeBytes: number;
  url: string;
  available?: boolean;
}

export interface TechnicianOrderDetail {
  order: OrderedService;
  findings?: string | null;
  conclusion?: string | null;
  values: TechnicianLabValue[];
  media: TechnicianResultMedia[];
}

export interface TechnicianServiceDetail {
  service: TechnicianMedicalService;
  labParameters: TechnicianLabParameter[];
}

export interface TechnicianQueueFilters {
  status: OrderedServiceStatus | 'ALL' | 'ACTIVE' | 'CALLED' | 'ABSENT';
  roomId?: number;
  keyword?: string;
  pageSize: number;
  serviceId: string;
  fromDate: string;
  toDate: string;
  page: number;
}

export interface TechnicianResultSave {
  orderedServiceId: number;
  findings: string;
  conclusion: string;
  values: { labParameterId: number; value: number | null; valueText: string | null }[];
}

export interface TechnicianRoom { id: number; code: string; name: string; location?: string | null; roomType: string; active: boolean; load: number }
export type TechnicianQueueStatus = 'WAITING' | 'CALLED' | 'ABSENT' | 'IN_PROGRESS' | 'WAITING_RESULT' | 'COMPLETED' | 'CANCELLED';
export interface TechnicianOrderGroup { queueStatus: TechnicianQueueStatus; queuePosition?: number | null; canCall: boolean; encounterId: number; roomId?: number | null; roomName?: string | null; roomLocation?: string | null; patientId: number; patientCode: string; patientFullName: string; orders: OrderedService[] }
