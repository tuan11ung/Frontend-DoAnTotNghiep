'use client';

import type { ReactNode } from 'react';
import { DetailModal } from './DetailModal';
import { RecordStyleProvider } from './RecordStyleProvider';

/** Vùng nội dung cuộn và chân modal, dùng khi modal chứa form (flush). */
export const PATIENT_MODAL_BODY = 'min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5';
export const PATIENT_MODAL_FOOTER = 'flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200';
export const PATIENT_MODAL_FORM = 'flex min-h-0 flex-1 flex-col';
/** Lưới trường của form trong modal: luôn 2 cột đều nhau từ 480px, không xen dòng 1 cột. */
export const PATIENT_MODAL_GRID = 'grid min-w-0 gap-x-5 gap-y-4 min-[480px]:grid-cols-2';

/**
 * Khung modal của phân hệ bệnh nhân: cùng khung với "Chi tiết lịch hẹn" bên lễ tân (DetailModal),
 * chỉ đổi màu sang bảng màu bệnh nhân (class patient-modal trong record-typography.css).
 */
export function PatientModal({ title, onClose, size = 'form', flush = true, children }: {
  title: string;
  onClose: () => void;
  size?: 'form' | 'confirm';
  flush?: boolean;
  children: ReactNode;
}) {
  let sizeClass = 'patient-modal';
  if (size === 'confirm') {
    sizeClass = 'patient-modal patient-modal-confirm';
  }
  return <RecordStyleProvider>
    <DetailModal title={title} onClose={onClose} flush={flush} panelClassName={sizeClass}>{children}</DetailModal>
  </RecordStyleProvider>;
}
