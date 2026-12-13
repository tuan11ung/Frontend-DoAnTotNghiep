'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { AppointmentStatusBadge } from '@/src/shared/components/AppointmentStatusBadge';
import type { ReceptionAppointment, ReceptionInvoice } from '../api/reception-api';
import { ReceptionAppointments } from './ReceptionAppointments';
import { ReceptionDialog } from './ReceptionDialog';
import { ReceptionInvoiceStatus } from './ReceptionInvoiceStatus';

/**
 * Modal "Chi tiết lịch hẹn" (kèm check-in và thu tiền), dùng chung cho màn tra cứu lịch hẹn và màn đăng ký khám.
 * Nơi dùng nên truyền key={code} để mỗi lịch hẹn bắt đầu với state mới.
 */
export function ReceptionAppointmentDetailDialog({ code, onClosed, onBusyChange, onUpdated }: {
  code: string;
  onClosed: () => void;
  onBusyChange?: (busy: boolean) => void;
  onUpdated?: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [appointmentHeader, setAppointmentHeader] = useState<ReceptionAppointment | null>(null);
  const [invoiceView, setInvoiceView] = useState(false);
  const [invoiceHeader, setInvoiceHeader] = useState<ReceptionInvoice | null>(null);

  // useCallback giữ nguyên một hàm giữa các lần render, để effect của component con không chạy lặp.
  const handleBusyChange = useCallback((value: boolean) => {
    setBusy(value);
    if (onBusyChange) {
      onBusyChange(value);
    }
  }, [onBusyChange]);

  function close() {
    if (busy) {
      return;
    }
    setClosing(true);
  }

  let title = 'Chi tiết lịch hẹn';
  let headerBadge: ReactNode;
  if (invoiceView) {
    title = 'Chi tiết hóa đơn';
    if (invoiceHeader) {
      headerBadge = <ReceptionInvoiceStatus invoice={invoiceHeader} />;
    }
  } else if (appointmentHeader && appointmentHeader.appointmentCode === code) {
    headerBadge = <AppointmentStatusBadge soft status={appointmentHeader.status} displayStatus={appointmentHeader.displayStatus} />;
  }

  return <ReceptionDialog compact wide flush={invoiceView} title={title} headerBadge={headerBadge}
    open={!closing} onClose={close} onAfterClose={onClosed}>
    <ReceptionAppointments pending={false} initialReference={code} detailOnly allowCheckIn
      onDetailChange={setAppointmentHeader} onInvoiceChange={setInvoiceHeader}
      onInvoiceViewChange={setInvoiceView} onBusyChange={handleBusyChange} onUpdated={onUpdated} />
  </ReceptionDialog>;
}
